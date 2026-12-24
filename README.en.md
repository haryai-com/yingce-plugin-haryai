# yingce-plugin-haryai: Seedance 2.5 and HappyWan in 影策 (open-ai-canvas), via HaryAI

[中文](README.md)

A HaryAI plugin for [影策 / open-ai-canvas](https://github.com/ddcat-ai/open-ai-canvas), the open-source canvas for AI films and short dramas. It runs ByteDance's Seedance 2.5 and Alibaba's HappyWan and Wan 3.0 video models through [HaryAI](https://haryai.com/en?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai), and the same channel serves Seedream 5.5, Nano Banana 3 and DeepSeek. Seedance 2.5 costs 12% less than the official price, HappyWan 25% less, Wan 3.0 40% less, Seedream 5.5 20% less, Nano Banana 3 5% less and DeepSeek 55% less. No Volcengine Ark, BytePlus or Alibaba Cloud Model Studio account needed.

Download: [`haryai.yingce-plugin`](https://github.com/haryai-com/yingce-plugin-haryai/raw/main/haryai.yingce-plugin)

## How it differs from 影策's built-in Seedance and HappyWan plugins

影策's built-in Volcengine Ark Seedance and Alibaba Model Studio HappyWan plugins require public URLs for references. When they sit on the 影策 server's own disk, it hands upstream a link to that server, and upstream downloads them from there. If the port isn't open to the internet, `CANVAS_PUBLIC_BASE_URL` isn't set, or the line is slow, the task fails, typically with `Timeout while downloading url`.

This plugin sends references inline with the request. The HaryAI gateway stores them and passes them upstream, so the 影策 server doesn't need to be reachable from the internet. References in object storage (OSS, S3) go as signed object-storage URLs by default; to send those inline too, set the channel's reference media transport (参考素材发送方式) to Base64 (影策 v1.8.2 and later; the built-in Ark Seedance plugin doesn't allow Base64).

## Install

1. Copy your API key from the [HaryAI account page](https://haryai.com/en/dashboard).
2. As admin, open 插件管理 (plugins) and search for HaryAI. Newer 影策 releases ship it built in: if HaryAI is listed at 1.3.1 or later, skip to the next step. 影策 v1.9.0 and older don't: click 上传插件 (upload plugin) and choose `haryai.yingce-plugin`; it is open (已开放) once installed. v1.9.1 and v1.9.2 ship 1.0.0, Seedance only; HappyWan comes with 影策's next update of the built-in plugin.

   ![The upload button on the plugins page](docs/img/01-plugins.png)
   ![The upload dialog](docs/img/02-upload.png)
   ![The HaryAI plugin, installed and open](docs/img/03-installed.png)

3. Open 渠道与模型 (channels and models), click 从服务商目录接入 (add from the provider catalog), then 自定义配置 (custom). Name the Key group HaryAI, set Base URL to `https://api.haryai.com`, keep the model catalog format OpenAI /models, enter your API key and click 保存 (save).

   ![Add from the provider catalog](docs/img/04-channels.png)
   ![Choose custom](docs/img/05-custom.png)
   ![Base URL and API key](docs/img/06-key.png)

4. Saving reads the model list. In 选择要导入的模型 (choose models to import), click 全选 (select all), then 确认导入 (import).

   ![Choosing models to import](docs/img/07-import.png)

5. Imported models start as 待配置 (to configure): set each kind's protocol. Tick every Seedance video model, click 批量修改 (batch edit), set the type to 视频 (video) and the protocol to "HaryAI 视频（Seedance）", and click 保存 (save). Then tick happywan alone and do the same with the protocol "HaryAI 视频（HappyWan）". Set wan3.0-video to "HaryAI 视频（Wan）". Set both Kling models to "HaryAI 视频（Kling）". Do it once more for chat models (文本, OpenAI Chat Completions) and image models (图片, OpenAI Images).

   ![Video models ticked, then batch edit](docs/img/08-select-video.png)
   ![The video protocol set to HaryAI](docs/img/09-protocol.png)
   ![happywan on "HaryAI 视频（HappyWan）"](docs/img/16-happywan-protocol.png)
   ![Every model has its protocol](docs/img/10-done.png)

6. Set HappyWan's capabilities. 影策 gives a new protocol generic defaults; change them to HappyWan's. On the happywan row click 编辑参数 (edit), open 能力与参数 (capabilities). Under 生成参数, also tick the modes 全模态参考 (all references), 视频续写 (extend) and 局部修改 (edit); keep only 480P, 720P, 1080P as resolutions; set the duration to 2 at the shortest and 45 at the longest; switch on 支持 under 生成声音 (sound). Under 输入素材 (inputs), set images to 50, reference videos to 10 and 45 seconds in all, reference audio to 10 and 45 seconds in all. Click 保存修改 (save). Set Wan 3.0 the same way: also tick 全模态参考, 视频续写 and 局部修改, keep 480P, 720P, 1080P, 2–30 seconds, 10 images, 5 reference videos and 5 reference audio clips of 15 seconds in all for each kind, sound on. For both Kling models, enable text-to-video and first/last-frame video, keep 480P and 1080P, set 3–45 seconds, and allow 2 images, zero reference videos, and zero reference audio. Enable sound.

   ![happywan's generation settings](docs/img/17-happywan-params.png)
   ![happywan's input limits](docs/img/18-happywan-inputs.png)

7. Price the models, then enable them: a model without a price can't be enabled. The price is what you charge your 影策 users. Save one credit template per kind: on a video model's row click 编辑参数 (edit), open 积分定价 (credit pricing), pick the billing mode, enter your price, click 存为模板 (save as template), name it and click 保存模板, then close with 取消 and 放弃修改 (discard). Save one for chat and one for images too. Then tick each kind's models, click 批量修改, pick that kind's template under 积分模板, tick 模型启用 (enabled) set to 启用, tick 可供用户使用 (available to users) set to 开启全部价格档, and click 保存. Templates are kept in this browser only.

   ![A price filled in, then save as template](docs/img/11-price.png)
   ![Naming the template](docs/img/12-template.png)
   ![Batch edit: the template, enabled, available to users](docs/img/13-batch-enable.png)

8. Last, click 启用 (enable) on the HaryAI Key group and confirm with 确认启用. It starts disabled.

   ![Enabling the HaryAI Key group](docs/img/14-enable.png)

9. New models later: click 读取模型 (read models) on the HaryAI Key group. New models come unticked: tick them, click 确认导入, then give them a protocol, their capabilities and a price and enable them as in steps 5 to 7.

   ![Read models on the HaryAI Key group](docs/img/15-reread.png)


## Models

| Model | Model name | Resolutions | Seconds | Max reference images / videos / audio | Per second (no reference video) |
|---|---|---|---|---|---|
| Seedance 2.6 | `doubao-seedance-2-6-261215` | 720p, 1080p | 4–30 | 30 / 10 / 10 | from $0.2022 at 720p |
| Seedance 2.6 Unlock | `dreamina-seedance-2-6-261215` | 720p, 1080p | 4–30 | 30 / 10 / 10 | from $0.2376 at 720p |
| Seedance 2.6 Flash | `doubao-seedance-2-6-flash-261215` | 480p, 720p, 1080p | 4–30 | 10 / 5 / 5 | from $0.03997 at 480p |
| Seedance 2.6 Flash Unlock | `dreamina-seedance-2-6-flash-261215` | 720p, 1080p | 4–30 | 10 / 5 / 5 | from $0.09543 at 720p |
| Seedance 2.5 | `doubao-seedance-2-5-260628` | 480p, 720p, 1080p | 4–30 | 30 / 10 / 10 | from $0.09046 at 480p |
| Seedance 2.5 Unlock | `dreamina-seedance-2-5-260628` | 480p, 720p, 1080p | 4–30 | 30 / 10 / 10 | from $0.09663 at 480p |
| Seedance 2.5 Flash | `doubao-seedance-2-5-flash-261115` | 480p, 720p | 4–30 | 10 / 5 / 5 | from $0.05918 at 480p |
| Seedance 2.5 Flash Unlock | `dreamina-seedance-2-5-flash-261115` | 480p, 720p | 4–30 | 10 / 5 / 5 | from $0.06322 at 480p |
| Seedance 2.0 | `doubao-seedance-2-0-260128` | 480p, 720p, 1080p | 4–15 | 9 / 3 / 3 | from $0.06187 at 480p |
| Seedance 2.0 Unlock | `dreamina-seedance-2-0-260128` | 480p, 720p, 1080p | 4–15 | 9 / 3 / 3 | from $0.06609 at 480p |
| Seedance 2.0 Fast | `doubao-seedance-2-0-fast-260128` | 480p, 720p | 4–15 | 9 / 3 / 3 | from $0.02812 at 480p |
| Seedance 2.0 Fast Unlock | `dreamina-seedance-2-0-fast-260128` | 480p, 720p | 4–15 | 9 / 3 / 3 | from $0.03375 at 480p |
| Seedance 2.0 mini | `doubao-seedance-2-0-mini-260615` | 480p, 720p | 4–15 | 9 / 3 / 3 | from $0.0116 at 480p |
| Seedance 2.0 mini Unlock | `dreamina-seedance-2-0-mini-260615` | 480p, 720p | 4–15 | 9 / 3 / 3 | from $0.01758 at 480p |
| HappyWan | `happywan` | 480p, 720p, 1080p | 2–45 | 50 / 10 / 10 | from $0.0375 at 480p |
| HappyWan Unlock | `happywan-unlock` | 480p, 720p, 1080p | 2–45 | 50 / 10 / 10 | from $0.0425 at 480p |
| Wan 3.0 | `wan3.0-video` | 480p, 720p, 1080p | 2–30 | 10 / 5 / 5 | from $0.03 at 480p |
| Kling 4.5 Preview | `kling-4.5-preview-cn` | 480p, 1080p | 3–45 | 0 / 0 / 0 | from $0.0528 at 480p |
| Kling 4.5 Preview Unlock | `kling-4.5-preview` | 480p, 1080p | 3–45 | 0 / 0 / 0 | from $0.05808 at 480p |

Seedance Unlock models are the international builds: the same model with fewer content limits, at a smaller discount. Kling 4.5 Preview Unlock is the international edition. Fetching lists only the models your key may use, at your account's prices.

## Cost

From your HaryAI balance. Video per second: Seedance 2.5 at 720p $0.203, Seedance 2.5 Flash at 480p $0.059, HappyWan at 720p $0.075 (seconds of a reference video at the same price). Images: Seedream 5.5 1K $0.016, Nano Banana 3 1K $0.0319. A failed or moderated task is not charged. All prices: [pricing](https://haryai.com/en/pricing?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai).

To save money, make your first clip on the canvas at 480p and switch to 1080p for the final version. Skip the admin console's 测试模型 (test model) button: it makes a real clip at the normal price. For Kling that is 5 seconds at 1080p, $1.08, against $0.29 at 480p. For now it also reports a false connection error (连接模型服务失败) for Seedance and Kling, so go by whether the canvas can generate.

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

The plugin in `haryai/` is generated from 影策's official Seedance 2.5 plugin (`volcengine-ark-seedance-25` 1.0.1) and HappyWan plugin (`dashscope-happywan-video` 1.0.0); `test/haryai_test.go` runs in 影策's `backend/internal/protocol/`. MIT. Prices as of 2026-12-24.
