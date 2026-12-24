//! Volumen de .wav PCM 16 bits (igual que core/sounds.py::scaled_wav). Sin PyO3.
/// Devuelve un .wav de cabecera estándar de 44 bytes.
pub fn scaled_wav(d: &[u8], volume: i64) -> Result<Vec<u8>, String> {
    let bad = || "wav no soportado".to_string();
    if d.len() < 12 || &d[0..4] != b"RIFF" || &d[8..12] != b"WAVE" {
        return Err(bad());
    }
    let (mut i, mut fmt, mut data) = (12usize, None, None);
    while i + 8 <= d.len() {
        let sz = u32::from_le_bytes(d[i + 4..i + 8].try_into().unwrap()) as usize;
        let end = (i + 8 + sz).min(d.len());
        match &d[i..i + 4] {
            b"fmt " => fmt = Some(&d[i + 8..end]),
            b"data" => data = Some(&d[i + 8..end]),
            _ => {}
        }
        i = i + 8 + sz + (sz & 1);
    }
    let (f, pcm) = (fmt.ok_or_else(bad)?, data.ok_or_else(bad)?);
    if f.len() < 16 || u16::from_le_bytes([f[0], f[1]]) != 1 || u16::from_le_bytes([f[14], f[15]]) != 16 {
        return Err(bad());
    }
    let k = volume.clamp(0, 100) as f64 / 100.0;
    let n = pcm.len() / 2 * 2;
    let mut out = Vec::with_capacity(44 + n);
    out.extend_from_slice(b"RIFF");
    out.extend_from_slice(&((36 + n) as u32).to_le_bytes());
    out.extend_from_slice(b"WAVEfmt ");
    out.extend_from_slice(&16u32.to_le_bytes());
    out.extend_from_slice(&f[0..16]);
    out.extend_from_slice(b"data");
    out.extend_from_slice(&(n as u32).to_le_bytes());
    for c in pcm[..n].chunks_exact(2) {
        let v = i16::from_le_bytes([c[0], c[1]]) as f64;
        out.extend_from_slice(&((v * k) as i64 as i16).to_le_bytes());
    }
    Ok(out)
}
