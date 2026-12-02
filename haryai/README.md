# HaryAI

[HaryAI](https://haryai.com/zh) 按官方价打折提供视频、图片和对话模型。本插件把影策接到 HaryAI 网关 `https://api.haryai.com`。

## 接入

1. 在 [HaryAI 账户页](https://haryai.com/zh/dashboard) 复制 API Key。
2. 管理员在「插件管理」上传 `haryai.yingce-plugin` 并启用。
3. 新建渠道：协议选「HaryAI 视频（Seedance）」，Base URL 保持 `https://api.haryai.com`，填入 API Key，点「拉取模型」。

拉取到的就是这个 Key 能用的全部模型。视频模型使用本插件；对话模型和图片模型由网关标明类型，影策自动给它们配上自带的对话和图片协议，不用另建渠道。

## 参考素材

参考图、参考视频和参考音频随请求以内嵌数据发送，网关转存后再交给上游，所以影策服务器不需要能被公网访问。素材放在对象存储时，影策发送的是对象存储的签名地址，同样可用。

## 计费

从 HaryAI 余额扣费，价格见 [价格页](https://haryai.com/zh/pricing)。失败的任务不扣费。

完整接口见 [docs/interface.md](docs/interface.md)。
