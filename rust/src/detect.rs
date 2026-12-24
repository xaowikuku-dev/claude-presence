//! Procesos y ventanas visibles de Windows (equivale a core/procs.py y a window_list/visible_window_pids de Python).
use pyo3::prelude::*;
use std::collections::HashSet;
use windows::core::{BOOL, PWSTR};
use windows::Win32::Foundation::{CloseHandle, HWND, LPARAM, MAX_PATH};
use windows::Win32::System::Diagnostics::ToolHelp::{
    CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS,
};
use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
};
use windows::Win32::UI::WindowsAndMessaging::{
    EnumWindows, GetWindowTextLengthW, GetWindowTextW, GetWindowThreadProcessId, IsWindowVisible,
};

fn snapshot() -> Result<Vec<(u32, u32, String)>, String> {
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

fn exe_path(pid: u32) -> String {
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
fn visible_windows() -> Vec<(u32, Option<String>)> {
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

/// [(pid, ppid, nombre)] de todos los procesos.
#[pyfunction]
pub fn process_snapshot(py: Python<'_>) -> PyResult<Vec<(u32, u32, String)>> {
    py.detach(snapshot).map_err(pyo3::exceptions::PyOSError::new_err)
}

/// Ruta del ejecutable de un proceso; "" si no se puede leer.
#[pyfunction]
pub fn process_exe(py: Python<'_>, pid: u32) -> String {
    py.detach(|| exe_path(pid))
}

/// [(pid, título)] de ventanas visibles con título.
#[pyfunction]
pub fn window_list(py: Python<'_>) -> Vec<(u32, String)> {
    py.detach(|| visible_windows().into_iter().filter_map(|(p, t)| t.map(|t| (p, t))).collect())
}

/// PIDs con alguna ventana visible (con o sin título): sirve para ignorar juegos en segundo plano (Roblox).
#[pyfunction]
pub fn visible_window_pids(py: Python<'_>) -> Vec<u32> {
    py.detach(|| visible_windows().into_iter().map(|(p, _)| p).collect::<HashSet<_>>().into_iter().collect())
}

#[allow(dead_code)]
const _: u32 = MAX_PATH;
