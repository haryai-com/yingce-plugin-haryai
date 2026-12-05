# yingce-plugin-haryai：在影策里用 Seedance 2.5（HaryAI 插件）

[English](README.en.md)

[影策](https://github.com/ddcat-ai/open-ai-canvas)（open-ai-canvas，AI 影视和短剧创作工作台）的 HaryAI 插件。通过 [HaryAI](https://haryai.com/zh?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai) 调用字节的视频模型 Seedance 2.5；同一个渠道里还能用图片模型 Seedream 5.5、Nano Banana 2.1，以及对话模型 DeepSeek。Seedance 2.5 是官方价的 88 折，Seedream 5.5 是 8 折，Nano Banana 2.1 是 5 折，DeepSeek 是 45 折。不用开火山方舟或 BytePlus 账号。

下载：[`haryai.yingce-plugin`](https://github.com/haryai-com/yingce-plugin-haryai/raw/main/haryai.yingce-plugin)

## 和影策自带的 Seedance 插件有什么不同

影策自带的火山方舟 Seedance 插件要求参考素材有公网地址：素材存在影策服务器本地时，它把影策自己的链接交给上游，由上游回来下载。影策服务器的端口没对外开放、没配置 `CANVAS_PUBLIC_BASE_URL`，或者线路太慢时，任务会失败，常见报错是 `Timeout while downloading url`。

本插件把参考素材随请求内嵌发送，HaryAI 网关先转存，再交给上游，影策服务器不需要能被公网访问。

素材存在对象存储（OSS、S3）时，影策默认发送对象存储的签名地址；要让它们也内嵌发送，把渠道的「参考素材发送方式」设为 Base64（影策 v1.8.2 起有这个设置，自带的火山方舟 Seedance 插件不允许 Base64）。

## 安装

1. 在 [HaryAI 账户页](https://haryai.com/zh/dashboard) 复制 API Key。
2. 管理员打开「插件管理」，点「上传插件」，选择 `haryai.yingce-plugin`。安装后插件默认就是「已开放」。

   ![插件管理里的「上传插件」](docs/img/01-plugins.png)
   ![上传插件对话框](docs/img/02-upload.png)
   ![安装好的 HaryAI 插件](docs/img/03-installed.png)

3. 打开「渠道与模型」，点「从服务商目录接入」，再点「自定义配置」。Key 分组名称填写 HaryAI，Base URL 填写 `https://api.haryai.com`，模型目录格式保持 OpenAI /models，再填写 API Key，点「保存」。

   ![渠道与模型里的「从服务商目录接入」](docs/img/04-channels.png)
   ![选择「自定义配置」](docs/img/05-custom.png)
   ![填写 Base URL 和 API Key](docs/img/06-key.png)

4. 保存后影策会读取模型目录。在「选择要导入的模型」里点「全选」或勾选要用的模型，再点「确认导入」。以后要更新列表，点「读取模型」。

   ![选择要导入的模型](docs/img/07-import.png)

5. 设置请求协议：勾选视频模型，点「批量修改」，类型选「视频」，调用协议选「HaryAI 视频（Seedance）」，保存。对话模型选类型「文本」和 OpenAI Chat Completions，图片模型选类型「图片」和 OpenAI Images。

   ![勾选视频模型后点「批量修改」](docs/img/08-select-video.png)
   ![调用协议选「HaryAI 视频（Seedance）」](docs/img/09-protocol.png)
   ![视频模型的请求协议已是 HaryAI](docs/img/10-done.png)

6. 为模型配好价格并启用，再启用这个 Key 分组（导入后默认停用）。

## 模型

| 模型 | 模型名 | 分辨率 | 时长（秒） | 参考图 / 视频 / 音频上限 | 每秒（不带参考视频） |
|---|---|---|---|---|---|
| Seedance 2.5 | `doubao-seedance-2-5-260628` | 480p、720p、1080p | 4–30 | 30 / 10 / 10 | 480p $0.09046 起 |
| Seedance 2.5 Unlock | `dreamina-seedance-2-5-260628` | 480p、720p、1080p | 4–30 | 30 / 10 / 10 | 480p $0.09663 起 |
| Seedance 2.5 Flash | `doubao-seedance-2-5-flash-261115` | 480p、720p | 4–30 | 10 / 5 / 5 | 480p $0.05918 起 |
| Seedance 2.5 Flash Unlock | `dreamina-seedance-2-5-flash-261115` | 480p、720p | 4–30 | 10 / 5 / 5 | 480p $0.06322 起 |
| Seedance 2.0 | `doubao-seedance-2-0-260128` | 480p、720p、1080p | 4–15 | 9 / 3 / 3 | 480p $0.06187 起 |
| Seedance 2.0 Unlock | `dreamina-seedance-2-0-260128` | 480p、720p、1080p | 4–15 | 9 / 3 / 3 | 480p $0.06609 起 |
| Seedance 2.0 Fast | `doubao-seedance-2-0-fast-260128` | 480p、720p | 4–15 | 9 / 3 / 3 | 480p $0.02812 起 |
| Seedance 2.0 Fast Unlock | `dreamina-seedance-2-0-fast-260128` | 480p、720p | 4–15 | 9 / 3 / 3 | 480p $0.03375 起 |
| Seedance 2.0 mini | `doubao-seedance-2-0-mini-260615` | 480p、720p | 4–15 | 9 / 3 / 3 | 480p $0.0116 起 |
| Seedance 2.0 mini Unlock | `dreamina-seedance-2-0-mini-260615` | 480p、720p | 4–15 | 9 / 3 / 3 | 480p $0.01758 起 |

名字带 Unlock 的是同一模型的 dreamina 版，内容限制更少（例如真人面孔），折扣小一些。读取模型时只列出你的 API Key 能用的模型，价格按你的账户。

## 费用

从 HaryAI 余额扣费。视频按秒：Seedance 2.5 720p 每秒 $0.203，Seedance 2.5 Flash 480p 每秒 $0.059。图片：Seedream 5.5 1K 每张 $0.016，Nano Banana 2.1 1K 每张 $0.0168。失败或审核没过的任务不扣费。全部价格见 [价格页](https://haryai.com/zh/pricing?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai)。

## 常见问题

**影策生成视频报 `Timeout while downloading url` 是什么原因？**
上游下载参考素材超时：素材地址指向影策服务器，而上游连不上或下载太慢。换用本插件（素材内嵌发送），或者把素材放到公网可访问的对象存储。

**影策支持哪些版本？**
插件在影策 v1.5.0、v1.6.0、v1.7.0、v1.8.0、v1.8.4、v1.9.0 上测试通过。其中 v1.5.0 的插件框架不支持传递草稿等扩展参数，之后的版本都支持。

**对话和图片模型也要装插件吗？**
不用。HaryAI 的对话和图片接口与 OpenAI 相同，在同一个渠道里选影策自带的 OpenAI Chat Completions 和 OpenAI Images 协议即可。

**结果视频怎么取？**
任务完成后，影策从 HaryAI 返回的下载地址取回视频，存成影策自己的素材。

## 相关

- [seedance-2.5-api](https://github.com/haryai-com/seedance-2.5-api)：Seedance 2.5 的接口、curl 示例和常见问题
- [beeftv-plugin-haryai](https://github.com/haryai-com/beeftv-plugin-haryai)：在 BeefTV 里用
- [seedance-comfyui](https://github.com/haryai-com/seedance-comfyui)：在 ComfyUI 里用
- [n8n-nodes-haryai](https://github.com/haryai-com/n8n-nodes-haryai)：在 n8n 里用
- 接口文档：[docs/video.md](https://haryai.com/docs/video.md)

插件 `haryai/` 由影策官方的 Seedance 2.5 插件（`volcengine-ark-seedance-25` 1.0.1）生成，`test/haryai_test.go` 放进影策的 `backend/internal/protocol/` 运行。MIT 许可。价格截至 2026-12-05。
