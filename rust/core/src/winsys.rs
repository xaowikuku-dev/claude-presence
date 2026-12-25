//! Procesos y ventanas visibles de Windows (equivale a core/procs.py y a window_list/visible_window_pids de Python).
use std::collections::HashMap;
use windows::core::{BOOL, PWSTR};
use windows::Win32::Foundation::{CloseHandle, HWND, LPARAM};
use windows::Win32::System::Diagnostics::ToolHelp::{
    CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS,
};
use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
};
use windows::Win32::UI::WindowsAndMessaging::{
    EnumWindows, GetWindowTextLengthW, GetWindowTextW, GetWindowThreadProcessId, IsWindowVisible,
};

pub fn snapshot() -> Result<Vec<(u32, u32, String)>, String> {
    let mut out = Vec::with_capacity(512);
    unsafe {
        let h = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0).map_err(|e| e.to_string())?;
        let mut pe = PROCESSENTRY32W { dwSize: std::mem::size_of::<PROCESSENTRY32W>() as u32, ..Default::default() };
        let mut ok = Process32FirstW(h, &mut pe).is_ok();
        while ok {
            let n = pe.szExeFile.iter().position(|&c| c == 0).unwrap_or(pe.szExeFile.len());
            out.push((pe.th32ProcessID, pe.th32ParentProcessID, String::from_utf16_lossy(&pe.szExeFile[..n])));
            ok = Process32NextW(h, &mut pe).is_ok();
        }
        let _ = CloseHandle(h);
    }
    Ok(out)
}

pub fn exe_path(pid: u32) -> String {
    unsafe {
        let Ok(h) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) else { return String::new() };
        let mut buf = vec![0u16; 32768];
        let mut len = buf.len() as u32;
        let r = QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, PWSTR(buf.as_mut_ptr()), &mut len);
        let _ = CloseHandle(h);
        if r.is_ok() { String::from_utf16_lossy(&buf[..len as usize]) } else { String::new() }
    }
}

/// Ventanas visibles: (pid, título); el título es None si no tiene.
pub fn visible_windows() -> Vec<(u32, Option<String>)> {
    unsafe extern "system" fn cb(hwnd: HWND, lp: LPARAM) -> BOOL {
        let out = &mut *(lp.0 as *mut Vec<(u32, Option<String>)>);
        if IsWindowVisible(hwnd).as_bool() {
            let mut pid = 0u32;
            GetWindowThreadProcessId(hwnd, Some(&mut pid));
            let n = GetWindowTextLengthW(hwnd);
            let title = if n > 0 {
                let mut buf = vec![0u16; n as usize + 1];
                let got = GetWindowTextW(hwnd, &mut buf);
                (got > 0).then(|| String::from_utf16_lossy(&buf[..got as usize]))
            } else {
                None
            };
            out.push((pid, title));
        }
        BOOL(1)
    }
    let mut out: Vec<(u32, Option<String>)> = Vec::new();
    unsafe {
        let _ = EnumWindows(Some(cb), LPARAM(&mut out as *mut _ as isize));
    }
    out
}


/// Rutas de ejecutable en caché por proceso (pid, nombre): solo se abre el proceso la primera vez.
#[derive(Default)]
pub struct ExeCache(HashMap<u32, (String, String)>);

impl ExeCache {
    pub fn exe_of(&mut self, pid: u32, name: &str) -> String {
        if let Some((n, p)) = self.0.get(&pid) {
            if n == name {
                return p.clone();
            }
        }
        let p = exe_path(pid);
        self.0.insert(pid, (name.to_string(), p.clone()));
        p
    }

    /// Olvida los procesos que ya no existen.
    pub fn prune(&mut self, snap: &[(u32, u32, String)]) {
        let live: std::collections::HashSet<u32> = snap.iter().map(|p| p.0).collect();
        self.0.retain(|k, _| live.contains(k));
    }
}

/// Línea de comandos de un proceso (x64, mismo usuario). Vacía si no se puede leer. Una sola cadena, sin separar argumentos.
pub fn cmdline_of(pid: u32) -> String {
    use windows::Wdk::System::Threading::{NtQueryInformationProcess, ProcessBasicInformation};
    use windows::Win32::System::Diagnostics::Debug::ReadProcessMemory;
    use windows::Win32::System::Threading::PROCESS_VM_READ;
    #[repr(C)]
    #[derive(Default)]
    struct PBI {
        exit: isize,
        peb: usize,
        affinity: usize,
        prio: isize,
        pid: usize,
        parent: usize,
    }
    unsafe {
        let Ok(h) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_VM_READ, false, pid) else { return String::new() };
        let r = (|| -> Option<String> {
            let mut pbi = PBI::default();
            let mut ret = 0u32;
            NtQueryInformationProcess(h, ProcessBasicInformation, &mut pbi as *mut _ as *mut _, std::mem::size_of::<PBI>() as u32, &mut ret).ok().ok()?;
            let mut params: usize = 0;
            ReadProcessMemory(h, (pbi.peb + 0x20) as *const _, &mut params as *mut _ as *mut _, 8, None).ok()?;
            // UNICODE_STRING CommandLine en RTL_USER_PROCESS_PARAMETERS + 0x70: Length(u16), MaximumLength(u16), pad, Buffer(ptr)
            let mut us = [0u8; 16];
            ReadProcessMemory(h, (params + 0x70) as *const _, us.as_mut_ptr() as *mut _, 16, None).ok()?;
            let len = u16::from_le_bytes([us[0], us[1]]) as usize;
            let buf = usize::from_le_bytes(us[8..16].try_into().ok()?);
            if len == 0 || buf == 0 {
                return None;
            }
            let mut data = vec![0u16; len / 2];
            ReadProcessMemory(h, buf as *const _, data.as_mut_ptr() as *mut _, len, None).ok()?;
            Some(String::from_utf16_lossy(&data))
        })();
        let _ = CloseHandle(h);
        r.unwrap_or_default()
    }
}

/// Carpeta de Steam según el registro (HKCU\Software\Valve\Steam, SteamPath); None si no está.
pub fn steam_path() -> Option<String> {
    use windows::core::w;
    use windows::Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_SZ};
    unsafe {
        let mut buf = vec![0u16; 1024];
        let mut len = (buf.len() * 2) as u32;
        let r = RegGetValueW(HKEY_CURRENT_USER, w!(r"Software\Valve\Steam"), w!("SteamPath"), RRF_RT_REG_SZ, None, Some(buf.as_mut_ptr() as *mut _), Some(&mut len));
        if r.is_err() {
            return None;
        }
        let n = (len as usize / 2).saturating_sub(1);
        let p = String::from_utf16_lossy(&buf[..n]);
        std::path::Path::new(&p).is_dir().then_some(p)
    }
}

/// Idioma que eligió el instalador (HKCU\Software\ClaudePresence, InstallLang): "spanish"/"english".
pub fn install_lang() -> Option<String> {
    use windows::core::w;
    use windows::Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_SZ};
    unsafe {
        let mut buf = vec![0u16; 64];
        let mut len = (buf.len() * 2) as u32;
        RegGetValueW(HKEY_CURRENT_USER, w!(r"Software\ClaudePresence"), w!("InstallLang"), RRF_RT_REG_SZ, None, Some(buf.as_mut_ptr() as *mut _), Some(&mut len)).ok().ok()?;
        Some(String::from_utf16_lossy(&buf[..(len as usize / 2).saturating_sub(1)]))
    }
}
