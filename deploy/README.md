# 静态部署准备

此配置默认不发布。只有仓库变量 `OI_DEPLOY_ENABLED` 精确设置为 `true`，并且事件来自 main，才会进入受 `production` Environment 保护的部署任务。应先为 main 配置强制 PR 审核、必需的 Validate 检查、限制直接推送和管理员绕过，并为 production 配置人工审批及仅允许 main。可达 main 只能证明提交在其历史中，不能独立证明人工审核；开启发布前必须落实上述保护。手动工作流须从 main 运行，可输入完整小写 SHA，且该提交必须是 main 的祖先。部署工作流始终重新构建并检查指定提交，push 事件部署对应的 SHA。历史提交可能包含旧代码或数据，手动选择时须单独审核。

工作流日志由 GitHub Actions 保存，构建产物保留 30 天；服务器在 `logs/deploy.log` 记录切换。仅将 `web/dist` 及校验清单传至临时目录，只有 dist 进入网站目录。构建产物校验使用 SHA-256 清单和文件列表；此校验检测传输损坏，并不代替审核或来源认证。

```mermaid
flowchart LR
  A[人工审核并合并 main] --> B[Actions 数据校验与构建]
  B --> C[HTML 测试及 SHA-256 清单]
  C --> D{发布开关与环境审批}
  D --> E[SSH 固定主机密钥 / rsync 暂存]
  E --> F[校验完整性并创建 release]
  F --> G[原子切换 current]
  G --> H[非特权 Nginx 提供静态文件]
```

## 首次初始化（由服务器管理员未来执行，本任务未连接服务器）

1. 准备 Linux、Docker Compose、rsync、GNU coreutils、findutils、`flock`；创建专用非 root 用户 `oi-deploy`，禁止密码和交互式 root SSH。目录位于同一文件系统，创建 `/opt/opportunity-intelligence/{releases,incoming,logs,manifests,successes}`。部署用户需要写入该站点根目录及其数据目录，以创建和切换链接；管理脚本和 nginx 配置必须放在该用户不可写的站点目录以外。设置目录可遍历权限，使容器内非特权用户能读取 releases、current 和其中的静态文件。不要让部署用户加入 docker 组或拥有 Docker socket；docker 组通常等同宿主机 root 权限。SSH 用户及其他宿主机资源的最小权限需要结合 VPS 的实际账户、ACL、SSH 配置和隔离措施由管理员验证，普通 Unix 用户并不自动只能写入此目录。
2. 管理员将 `common.sh`、`deploy.sh`、`rollback.sh` 安装到 `/usr/local/libexec/oi` 并赋予执行权限，将 Dockerfile、nginx.conf、docker-compose.yml 安装到管理员专用的独立目录。在启用生产发布前，在隔离环境演练权限、回滚和保留策略。首次启动容器前需先有经审核的首个 release/current；管理员在配置目录运行 `docker compose build`、`docker compose run --rm nginx nginx -t` 和 `docker compose up -d`。容器只绑定主机 `127.0.0.1:8080`；如需外部访问须另行设计防火墙、入口与 TLS。镜像基于非特权 Nginx，读取整个站点父目录是为了使切换软链接对容器生效；Nginx 的 root 仅指向 current。
3. 为部署用户生成独立 SSH 密钥，并在服务器设置其公钥。通过可信的带外渠道核对服务器主机密钥指纹后，生成正确端口对应的 known_hosts 项；不要使用未经核对的 `ssh-keyscan` 结果。建议限定源地址及密钥用途，取消端口转发、代理转发、X11 和 TTY；部署需要远程执行 mkdir、rsync 和部署脚本，强制命令限制必须兼容这三项并经实际验证。密钥泄露仍可让攻击者以部署用户权限修改网站，因此该用户及其可写目录必须隔离。不要为其配置任意 sudo 或 Docker 权限。
4. 在 GitHub `production` Environment 配置 Secrets：`OI_SSH_HOST`、`OI_SSH_PORT`、`OI_SSH_USER`、`OI_SSH_PRIVATE_KEY`、`OI_SSH_KNOWN_HOSTS`。私钥仅保存在 Secrets，不放入仓库和日志。先验证各项环境保护，最后由授权人员设置仓库变量 `OI_DEPLOY_ENABLED=true`；本次不创建任何 Secrets，也不启用开关。

## 发布和回滚

部署脚本使用同一文件系统内 `rename` 切换软链接，失败的上传或完整性检查不会切换 current。部署和回滚通过 `flock` 串行化。重复部署相同 SHA 仅在内容一致时允许。保留至少最近五个成功版本，额外保护 current 和 previous；失败的临时上传留在 incoming，需由管理员在确认不再使用后清理。启动后检查日志及 HTTP 响应；脚本不替代真实服务器健康检查。回滚由授权管理员以部署用户权限运行 `/usr/local/libexec/oi/rollback.sh`，脚本验证 previous 的完整性，切换后 previous 指向原 current；再次回滚将切回。脚本不会删除 release。生产 DNS、HTTPS、Cloudflare 和 canonical URL 在域名确定后单独设计。

缓存仅对 Astro 的指纹资源 `/_astro/` 使用长期 immutable；其他内容采用 no-cache，避免对无指纹图片或 HTML 长期缓存。配置使用镜像内标准 MIME 映射和 gzip。
