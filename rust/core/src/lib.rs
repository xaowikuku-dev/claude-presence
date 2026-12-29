//! Núcleo de FreePresence en Rust, sin PyO3: lo usan el módulo de Python y (parte 4) la app Tauri.
pub mod backup;
pub mod badges;
pub mod config;
pub mod counter;
pub mod detect;
pub mod discord;
pub mod fetch;
pub mod games;
pub mod gamestats;
pub mod net;
pub mod notify;
pub mod lrc;
pub mod lyrics;
pub mod presence;
pub mod service;
pub mod sounds;
pub mod update;
pub mod musicstats;
pub mod steam;
pub mod streak;
pub mod usage;
pub mod wav;
#[cfg(windows)]
pub mod winsys;
#[cfg(windows)]
pub mod media;
