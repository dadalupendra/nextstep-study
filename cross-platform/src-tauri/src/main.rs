#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        // Do not expose filesystem, shell, or arbitrary URL commands to web content.
        .run(tauri::generate_context!())
        .expect("error while running NextStep Study");
}
