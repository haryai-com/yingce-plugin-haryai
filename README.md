# yingce-plugin-haryai：在影策里用 Seedance 2.5 和 HappyWan（HaryAI 插件）

[English](README.en.md)

[影策](https://github.com/ddcat-ai/open-ai-canvas)（open-ai-canvas，AI 影视和短剧创作工作台）的 HaryAI 插件。通过 [HaryAI](https://haryai.com/zh?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai) 调用字节的视频模型 Seedance 2.5 和阿里的视频模型 HappyWan、Wan 3.0；同一个渠道里还能用图片模型 Seedream 5.5、Nano Banana 3，以及对话模型 DeepSeek。Seedance 2.5 是官方价的 88 折，HappyWan 是 75 折，Wan 3.0 是 6 折，Seedream 5.5 是 8 折，Nano Banana 3 是 95 折，DeepSeek 是 45 折。不用开火山方舟、BytePlus 或阿里云百炼账号。

下载：[`haryai.yingce-plugin`](https://github.com/haryai-com/yingce-plugin-haryai/raw/main/haryai.yingce-plugin)

## 和影策自带的 Seedance、HappyWan 插件有什么不同

影策自带的火山方舟 Seedance 插件和阿里云百炼 HappyWan 插件都要求参考素材有公网地址：素材存在影策服务器本地时，它把影策自己的链接交给上游，由上游回来下载。影策服务器的端口没对外开放、没配置 `CANVAS_PUBLIC_BASE_URL`，或者线路太慢时，任务会失败，常见报错是 `Timeout while downloading url`。

本插件把参考素材随请求内嵌发送，HaryAI 网关先转存，再交给上游，影策服务器不需要能被公网访问。

素材存在对象存储（OSS、S3）时，影策默认发送对象存储的签名地址；要让它们也内嵌发送，把渠道的「参考素材发送方式」设为 Base64（影策 v1.8.2 起有这个设置，自带的火山方舟 Seedance 插件不允许 Base64）。

## 安装

1. 在 [HaryAI 账户页](https://haryai.com/zh/dashboard) 复制 API Key。
2. 管理员打开「插件管理」，搜索 HaryAI。新版影策内置了这个插件，列表里有 HaryAI 且版本是 1.3.1 或更高，就不用上传，直接下一步。v1.9.0 及更早的影策没有内置，点「上传插件」，选择 `haryai.yingce-plugin`，安装后默认就是「已开放」。v1.9.1 和 v1.9.2 内置的是 1.0.0，只有 Seedance，影策更新内置插件后就有 HappyWan。

   ![插件管理里的「上传插件」](docs/img/01-plugins.png)
   ![上传插件对话框](docs/img/02-upload.png)
   ![安装好的 HaryAI 插件](docs/img/03-installed.png)

3. 打开「渠道与模型」，点「从服务商目录接入」，再点「自定义配置」。Key 分组名称填写 HaryAI，Base URL 填写 `https://api.haryai.com`，模型目录格式保持 OpenAI /models，再填写 API Key，点「保存」。

   ![渠道与模型里的「从服务商目录接入」](docs/img/04-channels.png)
   ![选择「自定义配置」](docs/img/05-custom.png)
   ![填写 Base URL 和 API Key](docs/img/06-key.png)

4. 保存后影策会读取模型目录。在「选择要导入的模型」里点「全选」，再点「确认导入」。

   ![选择要导入的模型](docs/img/07-import.png)

5. 导入的模型都是「待配置」，要按类型设置请求协议。勾选所有 Seedance 视频模型，点「批量修改」，类型选「视频」，调用协议选「HaryAI 视频（Seedance）」，点「保存」。再只勾选 happywan，同样点「批量修改」，类型选「视频」，调用协议选「HaryAI 视频（HappyWan）」。wan3.0-video 的调用协议选「HaryAI 视频（Wan）」。两款 Kling 的调用协议选「HaryAI 视频（Kling）」。对话模型类型选「文本」、协议选 OpenAI Chat Completions，图片模型类型选「图片」、协议选 OpenAI Images，各做一次。

   ![勾选视频模型后点「批量修改」](docs/img/08-select-video.png)
   ![调用协议选「HaryAI 视频（Seedance）」](docs/img/09-protocol.png)
   ![happywan 的调用协议选「HaryAI 视频（HappyWan）」](docs/img/16-happywan-protocol.png)
   ![每个模型都设好了请求协议](docs/img/10-done.png)

6. 设置 HappyWan 的能力参数。影策给新协议的是通用默认值，要改成 HappyWan 的。在 happywan 那一行点「编辑参数」，打开「能力与参数」。在「生成参数」里，「支持模式」再勾选「全模态参考」「视频续写」和「局部修改」，「输出分辨率」只留 480P、720P、1080P，「视频时长」的「最短」填 2、「最长」填 45，「生成声音」打开「支持」。在「输入素材」里，「最大图片引用」填 50，「参考视频最多段数」填 10，「参考视频总时长上限」填 45，「参考音频最多段数」填 10，「参考音频总时长上限」填 45。点「保存修改」。Wan 3.0 同样设置：「支持模式」再勾选「全模态参考」「视频续写」和「局部修改」，分辨率只留 480P、720P、1080P，时长 2 到 30 秒，参考图片 10 张，参考视频 5 段、总时长 15 秒，参考音频 5 段、总时长 15 秒，「生成声音」打开「支持」。两款 Kling 的模式设为文生视频和首尾帧，分辨率只留 480P、1080P，时长设为 3 到 45 秒，最大图片引用设为 2，参考视频和音频设为 0。生成声音打开「支持」。

   ![happywan 的生成参数](docs/img/17-happywan-params.png)
   ![happywan 的输入素材](docs/img/18-happywan-inputs.png)

7. 设置价格，再启用模型。没有价格的模型启用不了。价格是你向影策用户收的，按你自己的定价填写。先给每类模型存一个积分模板：在一个视频模型那一行点「编辑参数」，打开「积分定价」，选计费方式，填写售价，点「存为模板」，填写模板名称，点「保存模板」，再点「取消」和「放弃修改」关掉。对话和图片模型各存一个。然后勾选同一类模型，点「批量修改」，「积分模板」选这一类的模板，勾选「模型启用」并选「启用」，勾选「可供用户使用」并选「开启全部价格档」，点「保存」。积分模板只保存在当前这台电脑的浏览器里。

   ![积分定价里填好售价，旁边是「存为模板」](docs/img/11-price.png)
   ![填写积分模板名称，点「保存模板」](docs/img/12-template.png)
   ![批量修改里选好积分模板并启用](docs/img/13-batch-enable.png)

8. 最后在 Key 分组 HaryAI 那一行点「启用」，再点「确认启用」。导入后它默认是停用的。

   ![Key 分组 HaryAI 那一行的「启用」](docs/img/14-enable.png)

9. 以后上了新模型：在 Key 分组 HaryAI 那一行点「读取模型」。新模型默认不勾选，勾选它们，点「确认导入」，再按第 5 到 7 步给新模型设置请求协议、能力参数和价格并启用。

   ![Key 分组 HaryAI 那一行的「读取模型」](docs/img/15-reread.png)


## 模型

| 模型 | 模型名 | 分辨率 | 时长（秒） | 参考图 / 视频 / 音频上限 | 每秒（不带参考视频） |
|---|---|---|---|---|---|
| Seedance 2.6 | `doubao-seedance-2-6-261215` | 720p、1080p | 4–30 | 30 / 10 / 10 | 720p $0.2022 起 |
| Seedance 2.6 Unlock | `dreamina-seedance-2-6-261215` | 720p、1080p | 4–30 | 30 / 10 / 10 | 720p $0.2376 起 |
| Seedance 2.6 Flash | `doubao-seedance-2-6-flash-261215` | 480p、720p、1080p | 4–30 | 10 / 5 / 5 | 480p $0.03997 起 |
| Seedance 2.6 Flash Unlock | `dreamina-seedance-2-6-flash-261215` | 720p、1080p | 4–30 | 10 / 5 / 5 | 720p $0.09543 起 |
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
| HappyWan | `happywan` | 480p、720p、1080p | 2–45 | 50 / 10 / 10 | 480p $0.0375 起 |
| HappyWan Unlock | `happywan-unlock` | 480p、720p、1080p | 2–45 | 50 / 10 / 10 | 480p $0.0425 起 |
| Wan 3.0 | `wan3.0-video` | 480p、720p、1080p | 2–30 | 10 / 5 / 5 | 480p $0.03 起 |
| Kling 4.5 Preview | `kling-4.5-preview-cn` | 480p、1080p | 3–45 | 0 / 0 / 0 | 480p $0.0528 起 |
| Kling 4.5 Preview Unlock | `kling-4.5-preview` | 480p、1080p | 3–45 | 0 / 0 / 0 | 480p $0.05808 起 |

Seedance Unlock 是国际版，内容限制更少。Kling 4.5 Preview Unlock 是国际版。读取模型时只列出你的 API Key 能用的模型，价格按你的账户。

## 费用

从 HaryAI 余额扣费。视频按秒：Seedance 2.5 720p 每秒 $0.203，Seedance 2.5 Flash 480p 每秒 $0.059，HappyWan 720p 每秒 $0.075（参考视频的秒数也按同价计）。图片：Seedream 5.5 1K 每张 $0.016，Nano Banana 3 1K 每张 $0.0319。失败或审核没过的任务不扣费。全部价格见 [价格页](https://haryai.com/zh/pricing?utm_source=github&utm_medium=readme&utm_campaign=yingce-plugin-haryai)。

省钱建议：接好后直接去画布生成第一条视频，分辨率先选 480P，效果满意了再用 1080P 出成片。后台的「测试模型」不用点，它会真的生成一条视频，按正常价格收费。Kling 默认用 1080P 测试，一次 $1.08，同样 5 秒的 480P 是 $0.29。目前用它测试 Seedance 和 Kling 还会误报「连接模型服务失败」，以画布里能不能生成为准。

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

插件 `haryai/` 由影策官方的 Seedance 2.5 插件（`volcengine-ark-seedance-25` 1.0.1）和 HappyWan 插件（`dashscope-happywan-video` 1.0.0）生成，`test/haryai_test.go` 放进影策的 `backend/internal/protocol/` 运行。MIT 许可。价格截至 2026-12-24。
