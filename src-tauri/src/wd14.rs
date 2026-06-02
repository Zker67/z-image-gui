// WD14 Tagger Module
use base64::prelude::*;
use serde_json::json;
use std::fs;

#[derive(serde::Deserialize)]
struct Wd14Response {
    data: Vec<serde_json::Value>,
}

pub async fn reverse_image(image_path: String) -> Result<String, String> {
    // 1. Read Image File
    let image_data = fs::read(&image_path)
        .map_err(|e| format!("Failed to read image file: {}", e))?;

    // 2. Encode to Base64
    let encoded = BASE64_STANDARD.encode(&image_data);
    let img_data_uri = format!("data:image/jpeg;base64,{}", encoded);

    // 3. Construct Payload (fn_index=0 for WD14 Tagger)
    let payload = json!({
        "fn_index": 0,
        "data": [
            img_data_uri,
            "wd14-convnext",
            0.35,
            true,
            true,
            false,
            true
        ]
    });

    // 4. Send Request (Try run/predict first, then api/predict)
    let client = reqwest::Client::new();
    let url_run = "https://deepghs-wd14-tagging-online.hf.space/run/predict";
    
    let resp = client.post(url_run)
        .json(&payload)
        .send()
        .await;

    match resp {
        Ok(res) => {
             match process_response(res).await {
                 Ok(tags) => Ok(tags),
                 Err(_primary_err) => {
                     // Fallback
                     let url_api = "https://deepghs-wd14-tagging-online.hf.space/api/predict";
                     let resp_fallback = client.post(url_api).json(&payload).send().await
                         .map_err(|e| format!("Both endpoints failed. Primary: {}; Fallback: {}", _primary_err, e))?;
                     process_response(resp_fallback).await
                 }
             }
        }
        Err(e) => {
             Err(format!("Network request failed: {}", e))
        }
    }
}

async fn process_response(res: reqwest::Response) -> Result<String, String> {
    if !res.status().is_success() {
         return Err(format!("Server returned error status: {}", res.status()));
    }
    let json: Wd14Response = res.json().await
        .map_err(|e| format!("Failed to parse JSON response: {}", e))?;
    
    // The tags are usually at index 1
    if let Some(tags_val) = json.data.get(1) {
         if let Some(tags) = tags_val.as_str() {
             return Ok(tags.to_string());
         }
    }
    Err("Could not find tags in response data".to_string())
}
