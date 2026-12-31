<h1 align="center">ClipNote · 剪记</h1>

<p align="center">自部署的个人纯文本剪切板，在手机和电脑之间实时同步。</p>

<p align="center">
  <a href="#核心功能">核心功能</a> ·
  <a href="#部署">部署</a> ·
  <a href="#设备接入">设备接入</a> ·
  <a href="#插件系统">插件系统</a> ·
  <a href="#本地开发">本地开发</a>
</p>

<p align="center">
  <img src="assets/ClipNote-mainpic.png" alt="ClipNote" width="720" />
</p>

在手机上用快捷指令发送一段文字，电脑上打开的 ClipNote 就会显示新条目。点一下「复制」，就能把它粘贴到正在写的文档里。你也可以直接在浏览器中输入文字，或用脚本调用 API 写入。

ClipNote 面向单用户，所有设备共用一个 API Key。只同步主动添加的纯文本，不会自动读取系统剪贴板，也不存储图片或文件。

## 核心功能

- **分类整理**　按用途新建剪切板，按名称搜索或手动置顶。条目可以编辑、转移、删除，也可以用「检查重复」找出同一剪切板中内容相同的条目。
- **跨设备同步**　WebSocket 实时推送变更，断线重连后自动刷新数据。设置设备名称后，可以在条目上看到来源。
- **临时草稿**　每个剪切板分别保留未发送的输入。切换剪切板、设置或插件页面后可以继续写，刷新页面会清空草稿。
- **桌面与移动操作**　桌面端按 `Enter` 添加，`Shift + Enter` 换行。移动端长按条目打开操作面板。可在「设置 → 条目操作」调整按钮顺序和可见性。
- **内容遮挡**　标记为 NSFW 的剪切板默认模糊列表正文。点击眼睛图标可临时查看，切换剪切板后恢复模糊。编辑时和 API 返回的内容仍是明文。
- **插件扩展**　用 [`.CVT` 插件](#插件系统)处理整条文本，或给桌面端的文本选择工具栏添加操作。

## 部署

一个容器同时提供 Web 界面、REST API 和 WebSocket。SQLite 数据库保存在容器内的 `/data/clipnote.db`，请将 `/data` 挂载到持久卷。

以下三种方式任选其一。预构建镜像支持 `linux/amd64` 和 `linux/arm64`。`latest` 对应最新发布版，当前分支尚未发布的功能需要从源码构建。

### Docker Compose（推荐）

准备 Docker Engine 20.10+、Docker Compose v2 和 OpenSSL。在空目录中创建 `compose.yaml`。

```yaml
services:
  app:
    image: ghcr.io/syrnaxei/clipnote:latest
    ports:
      - "${CLIPNOTE_PORT:-31291}:3000"
    environment:
      API_KEY: ${API_KEY:?API_KEY is required - set it in .env}
    volumes:
      - clipnote-data:/data
    restart: unless-stopped

volumes:
  clipnote-data:
```

首次部署时，在同一目录生成密钥并启动服务。已有 `.env` 时请沿用其中的 `API_KEY`，跳过生成步骤。

```bash
(umask 077 && echo "API_KEY=$(openssl rand -hex 32)" > .env)
docker compose up -d
```

升级时在原目录执行 `docker compose pull && docker compose up -d`，保留原来的 `.env` 和数据卷。

### `docker run`

在空目录中执行以下命令。已有 `.env` 时跳过第一行。

```bash
(umask 077 && echo "API_KEY=$(openssl rand -hex 32)" > .env)
docker run -d --name clipnote \
  -p 31291:3000 \
  --env-file .env \
  -v clipnote-data:/data \
  --restart unless-stopped \
  ghcr.io/syrnaxei/clipnote:latest
```

### 从源码构建

在仓库根目录使用 [Dockerfile](Dockerfile) 构建本地镜像。若要运行特定分支的代码，请在构建前切换到对应分支。

```bash
git clone https://github.com/Syrnaxei/ClipNote.git clipnote
cd clipnote
docker build -t clipnote:local .
```

构建完成后，按上面的 `docker run` 步骤生成密钥并启动，将命令最后一行的 `ghcr.io/syrnaxei/clipnote:latest` 换成 `clipnote:local`。

如需使用中国大陆镜像源，可在构建时通过 `--build-arg NODE_IMAGE=...` 和 `--build-arg NPM_REGISTRY=...` 指定基础镜像和 npm 源，取值参考[国内版 Compose 配置](docker/docker-compose.cn.yml)。

### 首次连接

1. 在部署机器上打开 `http://localhost:31291`，同一局域网内的其他设备访问 `http://<服务器IP>:31291`。
2. 输入 `.env` 中 `API_KEY=` 后面的值，点击「新建剪切板」，添加一段文字。
3. 在另一台设备上用同一密钥连接，打开该剪切板，确认能看到并复制这段文字。

> 示例端口默认对外开放，HTTP 会明文传输密钥和正文。请限制端口访问范围，跨公网使用前配置 HTTPS。浏览器会在本地保存密钥，请只在可信设备上连接。

备份、恢复和 HTTPS 配置见[部署指南](docs/DEPLOY.md)。从 ClipVault 升级时，**旧 Docker 卷中的数据需要手动迁移**。按指南第 7 节搬迁后，服务启动时会自动重命名旧数据库文件。

## 设备接入

打开目标剪切板，点击右上角「信息」，在「剪切板信息」中复制 UUID。脚本和快捷指令都用这个 UUID 指定写入位置。修改 UUID 后，记得同步更新这些客户端。

### Apple 快捷指令

在 iOS、iPadOS 或 macOS 上获取快捷指令，配置服务地址、API Key 和剪切板 UUID，即可把系统剪贴板中的文本发送到 ClipNote。

<a href="https://www.icloud.com/shortcuts/99a3eb2586d04c1e9283fe5273534bc4">
  <img src="assets/badge-dark.svg" alt="获取 Apple 快捷指令" height="36" />
</a>

### 脚本写入

在终端中设置环境变量 `API_KEY`，把下方的 `<剪切板UUID>` 替换为刚才复制的值。示例在部署机器上运行，远程调用时请替换服务地址。

```bash
curl -fsS http://localhost:31291/api/items \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"clipboard_uuid":"<剪切板UUID>","content":"来自终端的第一条消息","device":"工作电脑","device_type":"PC"}'
```

`POST /api/items` 每次追加一条文本，成功时返回 `201` 和新条目。`device` 和 `device_type` 均可省略。更多接口和 WebSocket 事件见[项目说明书](docs/SPEC.md)。

## 插件系统

在「插件管理」中导入 `.CVT` 文件并手动启用。插件保存在服务器上，所有设备共享，在触发操作的浏览器中运行。

| 插件类型 | 使用方式 | 启用规则 |
| --- | --- | --- |
| 文本处理 | 点击条目的插件按钮，对比原文和结果，确认后覆盖原文。可在提示中撤销一次 | 最多启用一个 |
| 文本选择工具栏 | 桌面端选中一段正文，点击匹配的插件按钮执行操作，例如用选中的 ISBN 搜书。返回值仅用于提示，不覆盖条目 | 可同时启用多个 |

两类插件都在 Web Worker 中运行，超时 3 秒后终止。工具栏插件通过能力桥请求打开网页、复制文本、读写插件私有存储或发送系统通知。**Worker 仍可访问网络**，请只导入可信来源的插件。

[插件规范](docs/PLUGINS.md)第 3.3 节和第 4.4 节分别提供了两类插件的完整示例。

## 本地开发

推荐使用 Node.js 22（至少 22.12）或 24 和 npm。在仓库根目录将 `.env.example` 复制为 `.env`，将 `API_KEY` 改为自己的开发密钥，再运行以下命令。

```bash
bash scripts/dev.sh
```

脚本会安装缺失的依赖并启动前后端。打开 `http://localhost:5173`，Vite 会将 `/api` 和 `/ws` 代理到本机的 `3000` 端口。按 `Ctrl+C` 停止服务。

| 模块 | 技术栈 | 验证命令（在仓库根目录执行） |
| --- | --- | --- |
| Web | React 19、Vite 7、TypeScript | `(cd web && npm test && npx tsc -b)` |
| Server | Node.js、Express 5、ws、better-sqlite3（WAL）、Zod | `npm run typecheck --prefix server` |

## 文档

[项目说明书](docs/SPEC.md) · [部署指南](docs/DEPLOY.md) · [插件规范](docs/PLUGINS.md) · [开发指南](docs/DEV.md) · [界面设计](docs/DESIGN.md)

## License

[MIT](LICENSE)
