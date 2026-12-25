fn main() {
    println!("{:?}", fp_core::lyrics::fetch_lrclib("Girls Girls Girls", "IVE", "Looks Can Kill - EP", 162.0).map(|r| r.map(|v| v["synced"].as_str().map(|s| s.len()))));
}
