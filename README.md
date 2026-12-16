# TernTTY Plugins

[![Verify catalog](https://github.com/Xiao-Yang6666/TernTTY-Plugins/actions/workflows/catalog.yml/badge.svg)](https://github.com/Xiao-Yang6666/TernTTY-Plugins/actions/workflows/catalog.yml) · [Apache-2.0](LICENSE) · [桌面客户端](https://github.com/Xiao-Yang6666/TernTTY)

独立维护 [Rust / Wasm SDK](plugins/README.md)、功能插件、[主题与状态栏组件](extensions/README.md)。TernTTY 0.6.5 起默认从本仓库检查更新。也可以下载 [离线包](extensions) 在插件中心导入。

| 插件源码                     | 用途                                                    |
| ---------------------------- | ------------------------------------------------------- |
| [Docker](plugins/docker)     | 容器终端、文件管理、日志查询与按设备授权的 MCP 工具。1.2.1 需要客户端 ≥ 0.6.6 |
| [日志检测](plugins/logs)     | 分析宿主提供的登录与 Web 事件                           |
| [ClamAV](plugins/clam)       | 显示扫描结果，需要用户自行安装引擎                      |
| [会话概览](plugins/overview) | 只用会话计数的最小示例                                  |

## 贡献插件

1. 阅读 [开发指南](plugins/README.md)，用自己的命名空间和签名密钥。提交源码、样例和测试，写明权限和最低宿主版本。凭据、私钥与真实日志请留在本地。
2. 安装 Rust stable 和 Node 22，运行以下检查。CI 无需签名密钥。

   ```sh
   rustup target add wasm32-unknown-unknown
   npm run plugins:test
   npm run plugins:build
   npm test
   ```

3. 维护者审核变更。已有插件可以先提交源码，再在发布 PR 中同步清单与签名包。发行前在本地打包，更新 catalog.mjs 中的最低版本，运行 npm run plugins:index 和 npm test。索引、清单和包一起合入 main 即可分发。版本必须递增，沿用原作者的签名密钥。
4. 宿主控制设备访问、MCP 操作和面板渲染。已有能力范围内可独立发布，新增宿主接口请先在客户端仓库讨论。
