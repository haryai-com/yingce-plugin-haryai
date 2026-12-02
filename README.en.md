# yingce-plugin-haryai: Seedance 2.5 in 影策 (open-ai-canvas), via HaryAI

[中文](README.md)

A HaryAI plugin for [影策 / open-ai-canvas](https://github.com/ddcat-ai/open-ai-canvas), the open-source canvas for AI films and short dramas. It runs ByteDance's Seedance 2.5 video models through [HaryAI](https://haryai.com/en?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai), and the same channel serves Seedream 5.5, Nano Banana 2.1 and DeepSeek. Seedance 2.5 costs 12% less than the official price, Seedream 5.5 20% less, Nano Banana 2.1 50% less and DeepSeek 55% less. No Volcengine Ark or BytePlus account needed.

Download: [`haryai.yingce-plugin`](https://github.com/haryai-com/yingce-plugin-haryai/raw/main/haryai.yingce-plugin)

## How it differs from 影策's built-in Seedance plugin

影策's built-in Volcengine Ark Seedance plugin requires public URLs for references. When they sit on the 影策 server's own disk, it hands upstream a link to that server, and upstream downloads them from there. If the port isn't open to the internet, `CANVAS_PUBLIC_BASE_URL` isn't set, or the line is slow, the task fails, typically with `Timeout while downloading url`.

This plugin sends references inline with the request. The HaryAI gateway stores them and passes them upstream, so the 影策 server doesn't need to be reachable from the internet. References in object storage (OSS, S3) go as signed object-storage URLs by default; to send those inline too, set the channel's reference media transport (参考素材发送方式) to Base64 (影策 v1.8.2 and later; the built-in Ark Seedance plugin doesn't allow Base64).

## Install

1. Copy your API key from the [HaryAI account page](https://haryai.com/en/dashboard?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai).
2. As admin, open 插件管理 (plugins), click 上传插件 (upload) and choose `haryai.yingce-plugin`, then enable it.
3. Open 渠道与模型 (channels and models), click 新增系统渠道 (new system channel): Base URL `https://api.haryai.com`, model catalog format OpenAI /models, and your API key.
4. Click 拉取模型 (fetch models) and import the ones you want. Set each model's request protocol (batch edit works): video models "HaryAI 视频（Seedance）", chat models OpenAI Chat Completions, image models OpenAI Images. Set prices and enable them.

## Models

| Model | Model name | Resolutions | Seconds | Max reference images / videos / audio | Per second (no reference video) |
|---|---|---|---|---|---|
| Seedance 2.5 | `doubao-seedance-2-5-260628` | 480p, 720p, 1080p | 4–30 | 30 / 10 / 10 | from $0.09046 at 480p |
| Seedance 2.5 Unlock | `dreamina-seedance-2-5-260628` | 480p, 720p, 1080p | 4–30 | 30 / 10 / 10 | from $0.09663 at 480p |
| Seedance 2.5 Flash | `doubao-seedance-2-5-flash-261115` | 480p, 720p | 4–30 | 10 / 5 / 5 | from $0.05918 at 480p |
| Seedance 2.5 Flash Unlock | `dreamina-seedance-2-5-flash-261115` | 480p, 720p | 4–30 | 10 / 5 / 5 | from $0.06322 at 480p |

The Unlock models are the dreamina build of the same model, with fewer content limits (real people's faces, for example), at a smaller discount. Fetching lists only the models your key may use, at your account's prices.

## Cost

From your HaryAI balance. Video per second: Seedance 2.5 at 720p $0.203, Seedance 2.5 Flash at 480p $0.059. Images: Seedream 5.5 1K $0.016, Nano Banana 2.1 1K $0.0168. A failed or moderated task is not charged. All prices: [pricing](https://haryai.com/en/pricing?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai).

## Q&A

**Why does a 影策 video task fail with `Timeout while downloading url`?**
Upstream timed out downloading a reference: its URL points at the 影策 server, which upstream can't reach or reaches too slowly. Use this plugin (references go inline), or keep references in object storage that the internet can reach.

**Which 影策 versions work?**
The tests pass on 影策 v1.5.0, v1.6.0, v1.7.0, v1.8.0, v1.8.4, v1.9.0. On v1.5.0, 影策's plugin framework doesn't pass extension options such as draft; later versions do.

**Do chat and image models need a plugin?**
No. HaryAI's chat and image endpoints are OpenAI's; pick 影策's own OpenAI Chat Completions and OpenAI Images protocols on the same channel.

## Related

- [seedance-2.5-api](https://github.com/haryai-com/seedance-2.5-api): the Seedance 2.5 API, curl examples and Q&A
- [beeftv-plugin-haryai](https://github.com/haryai-com/beeftv-plugin-haryai): the same in BeefTV
- [seedance-comfyui](https://github.com/haryai-com/seedance-comfyui): in ComfyUI
- [n8n-nodes-haryai](https://github.com/haryai-com/n8n-nodes-haryai): in n8n
- API reference: [docs/video.md](https://haryai.com/docs/video.md)

The plugin in `haryai/` is generated from 影策's official Seedance 2.5 plugin (`volcengine-ark-seedance-25` 1.0.1); `test/haryai_test.go` runs in 影策's `backend/internal/protocol/`. MIT. Prices as of 2026-12-02.
