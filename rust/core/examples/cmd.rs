fn main() {
    for (pid, _pp, name) in fp_core::winsys::snapshot().unwrap() {
        if name.to_lowercase().starts_with("node") || name.to_lowercase().starts_with("claude") {
            println!("{}\t{}\t{}", pid, name, fp_core::winsys::cmdline_of(pid));
        }
    }
}
