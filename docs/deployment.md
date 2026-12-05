# blog.pasule.com 生产部署指南

## 日常发布

在 Windows 仓库根目录打开 PowerShell。先用 `git status --short --branch` 确认当前分支是 `astro-source`，并检查改动清单。发布脚本会执行 `git add -A`，新增、修改和删除的文件都会进入同一次提交。

```powershell
.\scripts\push.ps1 "feat: 更新友链"
```

根目录的 `.\push.ps1` 是同一命令的快捷入口，参数原样转交给 [scripts/push.ps1](../scripts/push.ps1)。如果只想发布已选文件，可以自行暂存、提交，再执行 `git push origin astro-source`。两种方式都由分支推送触发部署。

推送后，在 Actions 的 **Deploy to VPS** 中找到对应提交。最后一步 **Verify refreshed public site** 通过，才表示公网已验证本次发布。没有新提交推到远端时，可对 `astro-source` 手动运行该工作流。[查看部署记录](https://github.com/pasule/pasule.github.io/actions/workflows/deploy.yml)

## 自动部署如何生效

| 阶段 | 实际操作 |
| --- | --- |
| 构建 | GitHub 调度带 `pasule-vps` 标签的自托管 Linux x64 runner。VPS 检查 EdgeOne 配置并运行刷新逻辑测试，再安装依赖、执行 `pnpm check` 和 `pnpm run build`，将完整提交 SHA 写入 `dist/deployment.json`。 |
| 发布源站 | 发布脚本校验提交与产物，获取部署锁，将 `dist/` 复制到 `/www/wwwroot/pasule.com/releases/` 下的新目录，把 `_astro/` 资源同步到共享目录，然后原子切换 `current` 软链接。旧版本保留。 |
| 验证源站 | runner 用 HTTPS 直连本机 Nginx，读取 `deployment.json`。若返回值始终与本次提交不符，脚本将 `current` 切回上一版本。 |
| 验证公网 | 源站通过后，工作流调用 EdgeOne 对 `blog.pasule.com` 执行精准页面刷新（`purge_url` + `purge_prefix`，保留 `/_astro/` 不可变静态缓存），最多等待 5 分钟。随后按访客使用的 URL 检查提交标记，并将首页、友链页与本次构建逐字节比对。 |

步骤和检查项可在这里核对。[部署工作流](../.github/workflows/deploy.yml) · [源站发布脚本](../scripts/deploy-on-vps.sh) · [EdgeOne 刷新脚本](../scripts/edgeone-purge.py)

## 首次配置 VPS 和 GitHub

1. **准备源站。** 安装脚本面向 Ubuntu 22.04 x86_64。准备 Git、Python 3、curl、rsync 和 flock。站点根目录 `/www/wwwroot/pasule.com`、`releases/`、`shared/_astro/` 需已存在。首次自动发布前，`current` 必须是指向现有 release **绝对路径**的软链接。Nginx 从 `current/` 提供页面，从 `shared/_astro/` 提供静态资源。确认站点证书可用于本机 HTTPS 校验，EdgeOne 的回源目标指向这台 VPS。[Nginx 配置](../scripts/nginx/pasule.com.conf)
2. **安装 runner。** 在 VPS 仓库根目录以 root 执行 `bash scripts/setup-vps-runner.sh`。脚本安装固定版本的 Node.js、pnpm 和 Actions runner，为独立用户 `pasule-runner` 设置发布目录的组写权限。安装、注册和工作流均配置了本站的 Mihomo HTTP 代理，换机时先核对代理地址和出口。pnpm 缓存保留在 VPS 上供后续构建复用。[安装脚本](../scripts/setup-vps-runner.sh)
3. **注册 runner。** 从仓库 **Settings → Actions → Runners → New self-hosted runner** 获取注册令牌。在 VPS 以 root 执行 `bash scripts/register-vps-runner.sh`，按提示隐藏输入令牌。脚本为当前仓库注册 `pasule-vps` 并启动 systemd 服务。在 GitHub 的 Runners 页面确认它在线且带有同名标签。[注册脚本](../scripts/register-vps-runner.sh)
4. **配置 EdgeOne。** 在仓库 **Settings → Environments → production → Environment secrets** 添加下表三项。为专用腾讯云子用户授权本站的 `teo:CreatePurgeTask` 和 `teo:DescribePurgeTasks`。若设置来源 IP 限制，应填写 API 请求的实际出口，包括代理出口。[创建刷新任务](https://cloud.tencent.com/document/api/1552/80703) · [查询刷新任务](https://cloud.tencent.com/document/api/1552/80699)

| Secret | 值 |
| --- | --- |
| `TENCENTCLOUD_SECRET_ID` | 专用子用户的 SecretId |
| `TENCENTCLOUD_SECRET_KEY` | 同一子用户的 SecretKey |
| `EDGEONE_ZONE_ID` | `pasule.com` 对应的站点 ID，格式为 `zone-…` |

## 备用方式：从 Windows 直传源站

runner 不可用且需要立即更新源站时，在仓库根目录使用下列命令。运行 `pnpm run deploy` 会直接更新线上 `current`，无需再创建提交。命令中请保留 `run`，因为 `pnpm deploy` 是 pnpm 自带的另一条命令。

| PowerShell 命令 | 用途 |
| --- | --- |
| `.\scripts\deploy-local.ps1 -Check` | 显示目标主机、用户、端口，并检查本机私钥文件是否存在。SSH 连通性要在连接时才能确认。 |
| `pnpm run deploy` | 本机构建，打包并通过 SSH/SCP 上传，远端核对 SHA-256 和必需文件后切换 release。 |
| `pnpm run deploy:fast` | 直接发布已有的 `dist/`。仅在确认它就是待发布版本时使用。 |

目标主机默认取自脚本，可用 `PASULE_VPS_HOST` 覆盖。其余可覆盖项为 `PASULE_SSH_KEY`（默认 `~/.ssh/id_ed25519`）、`PASULE_VPS_USER`（默认 `root`）、`PASULE_VPS_PORT`（默认 `22`）。[参数与默认值](../scripts/deploy-local.ps1) · [上传与切换逻辑](../scripts/deploy-origin.ps1)

**直传后需自行验收。** 本机脚本会输出 `release` 和 `previous_release`。它跳过了 Actions 写入提交标记、源站 HTTP 验证和 EdgeOne 刷新的步骤。先直连源站确认本次改动，再在 EdgeOne 刷新 `blog.pasule.com`，用公网 URL 检查同一页面。

`push.ps1 -LocalDeploy` 会在推送后额外直传一次，同一次推送仍可触发 Actions。`-SkipBuild` 只影响这次直传，`-SkipDeploy` 也只跳过本机直传。需要单独补发源站时，直接用 `pnpm run deploy` 即可。

## 发布失败时怎么查

| 现象 | 检查与处理 |
| --- | --- |
| 推送后没有运行记录，或任务一直排队 | 核对远端 `astro-source` 是否收到新提交。已有记录但在排队时，检查 `pasule-vps` 是否在线、标签是否匹配，以及前一次生产部署是否还在运行。 |
| EdgeOne 配置检查或构建失败 | 本次工作流尚未切换源站。按失败步骤核对三个 Secrets、代理或构建日志。`python3 scripts/edgeone-purge.py --check` 只检查变量和站点 ID 格式，密钥权限要到调用 API 时才会验证。 |
| 源站校验失败 | 查看发布日志中的回滚结果，并在 VPS 检查 `current`、Nginx 根目录、证书和本地 HTTPS 响应。 |
| 刷新或公网比对失败 | 已通过验证的新 release 仍在源站。用任务日志中的 JobId 查 EdgeOne 刷新记录，核对权限、回源目标和缓存。修复后可重新刷新并复查公网，或在 `astro-source` 重新运行工作流。浏览器已有的本地缓存由浏览器管理。 |

自动发布后，可在 VPS 执行以下只读命令。两次 HTTP 响应的 `commit` 都应等于工作流的完整 SHA。源站与公网结果不同时，先查 EdgeOne 的回源和缓存。

```bash
readlink -f /www/wwwroot/pasule.com/current
curl -fsS --noproxy '*' --resolve blog.pasule.com:443:127.0.0.1 https://blog.pasule.com/deployment.json
curl -fsS --noproxy '*' https://blog.pasule.com/deployment.json
```

离线验证刷新逻辑可在仓库根目录运行 `python3 -m unittest discover -s scripts -p 'edgeone_purge_test.py'`。想了解本站从 GitHub Pages 迁到 VPS、再接入 EdgeOne 的原因，可读[《博客部署折腾记》](../src/content/posts/博客部署折腾记.md)。
