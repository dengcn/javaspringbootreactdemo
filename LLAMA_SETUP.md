# Local LLM Setup (llama-server + GGUF models)

This machine runs two local LLM servers via `llama-server` (llama.cpp).
Both expose an OpenAI-compatible API at `/v1/...` and are what this project's
dev environment talks to for AI features.

## 1. Install llama-server

Installed via winget (package `ggml.llamacpp`):

```powershell
winget install ggml.llamacpp
```

Binary location:

```
C:\Users\admin\AppData\Local\Microsoft\WinGet\Packages\ggml.llamacpp_Microsoft.Winget.Source_8wekyb3d8bbwe\llama-server.exe
```

(`where.exe llama-server` finds it; WinGet puts it on PATH.)

## 2. Models on disk

All models are GGUF quantizations stored under `C:\models\`:

| Model | Files | Location | Size (approx) |
|---|---|---|---|
| Qwen4-35B-A3B-UD-Q4_K_M | 2 parts (`...-00001-of-00002.gguf`, `...-00002-of-00002.gguf`) | `C:\models\Qwen4-35b\` | ~33 GB |
| DeepSeek-V4.1-Flash-1214 (GSQ-RCO-IQ1_M) | 5 parts (`...-00001-of-00005.gguf` … `-00005-of-00005.gguf`) | `C:\models\deepseek-v4.1-flash-1214\` | ~115 GB |
| DeepSeek-V4.1-Flash-1214 (Engram-IQ4_NL) | 1 file | `C:\models\deepseek-v4.1-flash-1214\` | ~103 GB |

Notes on quantization choice:

- **UD-Q4_K_M** (Unsloth Dynamic quantization): good quality/size trade-off for
  a 35B MoE model — this is the one currently serving the assistant.
- **IQ1_M / IQ4_NL**: extreme / large quants of the DeepSeek model; the 5-part
  split is normal for Hugging Face GGUF repos (download **all** parts —
  llama-server loads the first part and follows the split automatically).

To download models: search Hugging Face for the model name + `GGUF`, pick a
repo from the official publisher or a reputable quantizer (e.g. unsloth), and
download every part of the chosen quant into its own folder under `C:\models\`.
Only the `-00001-of-0000N` file needs to be passed with `-m`; the rest are
picked up automatically.

## 3. Running the servers

Current state — both are **already running**:

| Port | PID | Model served |
|---|---|---|
| 8080 | 19364 | `C:\models\deepseek-v4.1-flash-1214\DeepSeek-V4.1-Flash-1214-GSQ-RCO-IQ1_M-00001-of-00005.gguf` |
| 8081 | 11832 | `C:\models\Qwen4-35b\Qwen4-35B-A3B-UD-Q4_K_M-00001-of-00002.gguf` |

Typical launch command pattern (adjust flags to taste):

```powershell
llama-server -m "C:\models\Qwen4-35b\Qwen4-35B-A3B-UD-Q4_K_M-00001-of-00002.gguf" --host 127.0.0.1 --port 8081
```

> ⚠️ Ports 8080 and 8081 are occupied by these servers on this machine — that
> is why the Spring Boot backend uses **18081** (see `README.md`).

## 4. Quick verification

```powershell
# list loaded models
Invoke-RestMethod http://127.0.0.1:8081/v1/models

# chat completion
Invoke-RestMethod http://127.0.0.1:8081/v1/chat/completions -Method Post -ContentType "application/json" -Body (@{
  model = "qwen4-35b-a3b"
  messages = @(@{ role = "user"; content = "Hello" })
} | ConvertTo-Json -Depth 5)
```

## 5. Notes / caveats

- The exact original download URLs and launch flags for the currently running
  processes are not recoverable from the machine (process command lines were
  not readable from this shell), so the table above reflects the models
  verified live via `/v1/models` rather than the original commands.
- Both servers bind `127.0.0.1` only (not exposed to the network).
- To free port 8081 (if ever needed for the demo backend), stop the llama
  process with PID 11832 — but the AI assistant running this session uses it.