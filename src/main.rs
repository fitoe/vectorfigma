//! VectorFigma — Thin Rust desktop launcher for the open-source Figma UI3 clone.
//! All Auto Layout, Component sync, Prototype, and Dev Mode logic lives in `vectorfilm_plugin_editor::figma_core`.

use serde_json::{json, Value};
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::{Arc, Mutex};
use vectorfilm_plugin_editor::figma_core::FigmaSession;

const UI_HTML: &str = include_str!("../ui/index.html");
const UI_CSS: &str = include_str!("../ui/style.css");
const UI_JS: &str = include_str!("../ui/app.js");

fn write_http(stream: &mut TcpStream, status: &str, ct: &str, body: &[u8]) {
    let header = format!(
        "HTTP/1.1 {status}\r\nContent-Type: {ct}\r\nContent-Length: {}\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n",
        body.len()
    );
    let _ = stream.write_all(header.as_bytes());
    let _ = stream.write_all(body);
}

fn handle_client(mut stream: TcpStream, session: Arc<Mutex<FigmaSession>>) {
    let mut reader = BufReader::new(match stream.try_clone() {
        Ok(s) => s,
        Err(_) => return,
    });
    let mut req_line = String::new();
    if reader.read_line(&mut req_line).unwrap_or(0) == 0 {
        return;
    }
    let parts: Vec<&str> = req_line.split_whitespace().collect();
    let method = parts.first().copied().unwrap_or("GET");
    let path = parts.get(1).copied().unwrap_or("/");

    let mut content_len: usize = 0;
    loop {
        let mut line = String::new();
        if reader.read_line(&mut line).unwrap_or(0) == 0 || line == "\r\n" || line == "\n" {
            break;
        }
        if let Some((k, v)) = line.split_once(':') {
            if k.eq_ignore_ascii_case("content-length") {
                content_len = v.trim().parse().unwrap_or(0);
            }
        }
    }

    if method == "POST" && path == "/api/rpc" {
        let mut body = vec![0u8; content_len.min(8 * 1024 * 1024)];
        let _ = reader.read_exact(&mut body);
        let resp = match serde_json::from_slice::<Value>(&body) {
            Ok(req) => {
                let m = req.get("method").and_then(|v| v.as_str()).unwrap_or("get_state");
                let p = req.get("params").cloned().unwrap_or_else(|| json!({}));
                match session.lock() {
                    Ok(mut g) => match g.dispatch(m, &p) {
                        Ok(res) => json!({ "ok": true, "result": res }),
                        Err(err) => json!({ "ok": false, "error": err }),
                    },
                    Err(_) => json!({ "ok": false, "error": "lock poisoned" }),
                }
            }
            Err(e) => json!({ "ok": false, "error": format!("invalid json: {e}") }),
        };
        let bytes = serde_json::to_vec(&resp).unwrap_or_default();
        write_http(&mut stream, "200 OK", "application/json; charset=utf-8", &bytes);
        return;
    }

    match path {
        "/" | "/index.html" => write_http(&mut stream, "200 OK", "text/html; charset=utf-8", UI_HTML.as_bytes()),
        "/style.css" => write_http(&mut stream, "200 OK", "text/css; charset=utf-8", UI_CSS.as_bytes()),
        "/app.js" => write_http(&mut stream, "200 OK", "application/javascript; charset=utf-8", UI_JS.as_bytes()),
        _ => write_http(&mut stream, "404 Not Found", "text/plain", b"not found"),
    }
}

fn open_browser(url: &str) {
    #[cfg(target_os = "windows")]
    {
        let _ = std::process::Command::new("cmd").args(["/C", "start", "", url]).spawn();
    }
    #[cfg(target_os = "macos")]
    {
        let _ = std::process::Command::new("open").arg(url).spawn();
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let _ = std::process::Command::new("xdg-open").arg(url).spawn();
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let no_browser = args.iter().any(|a| a == "--no-browser");
    let port: u16 = args.iter().skip(1).find_map(|s| s.parse::<u16>().ok()).unwrap_or(7985);
    let listener = TcpListener::bind(format!("127.0.0.1:{port}"))
        .or_else(|_| TcpListener::bind("127.0.0.1:0"))
        .expect("failed to bind VectorFigma local port");
    let url = format!("http://{}", listener.local_addr().unwrap());
    let session = Arc::new(Mutex::new(FigmaSession::default()));

    println!("====================================================");
    println!("  VectorFigma v0.1.0 (Open-Source Figma UI3 Clone)");
    println!("  Studio URL: {url}");
    println!("====================================================");
    if !no_browser {
        open_browser(&url);
    }
    for incoming in listener.incoming().flatten() {
        let sess = Arc::clone(&session);
        std::thread::spawn(move || handle_client(incoming, sess));
    }
}
