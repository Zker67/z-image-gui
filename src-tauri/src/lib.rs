// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}


#[tauri::command]
fn copy_files_to_clipboard(paths: Vec<String>) -> Result<(), String> {
    use arboard::Clipboard;
    
    let mut clipboard = Clipboard::new().map_err(|e| e.to_string())?;
    
    // Convert valid paths to allow-list (helper check if needed, but arboard handles it)
    let files: Vec<String> = paths.into_iter().collect();
    
    if files.is_empty() {
        return Ok(());
    }

    clipboard.set().file_list(&files).map_err(|e| e.to_string())?;
    Ok(())
}

// Module declaration
mod wd14;

#[tauri::command]
async fn reverse_image_prompt(image_path: String) -> Result<String, String> {
    // Call the isolated logic in the wd14 module
    wd14::reverse_image(image_path).await
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![greet, copy_files_to_clipboard, reverse_image_prompt])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
