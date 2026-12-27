# 蝶笺展厅的维护

在源码包根目录执行 `node server.mjs`。需要 Node.js 22.13 或更新版本，建议使用 Node.js 24。SQLite 由 Node.js 提供，不需要安装依赖。某些版本会显示实验性功能提示。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `PORT` | `3000` | 监听端口 |
| `HOST` | `127.0.0.1` | 默认仅本机访问。容器内可改成 `0.0.0.0` |
| `GALLERY_DB` | `./data/gallery.sqlite` | 站点独立的展厅数据库文件，默认相对于项目根目录 |
| `TRUST_PROXY` | 关闭 | 仅在入口代理强制重写 `X-Real-IP` 且不允许用户直接访问后端时设为 `1` |
| `GALLERY_ADMIN_TOKEN` | 留空 | 站长密钥，至少 32 个字符。留空时后台查询与代撤展功能关闭 |

不同部署各自保存作品。要共享一个展厅，请让参与者访问同一个实例。面向公网时，用 HTTPS 反向代理保护传输，代理只转发到 Node 监听端口。不要直接把整个项目目录、数据库或环境变量放到静态服务器上。建议挂载持久化的 `data/` 目录，定期备份。停止进程后再整体复制数据库目录，别漏掉 SQLite 的 WAL 文件。此版本面向单台服务器。

## 参展和撤展

- `GET /api/gallery` 倒序返回作品，页面大小 12 条。将返回的 `next` 传给 `?cursor=…` 读取下一页。空值代表已到末页。单件查询使用 `?id=作品编号`。
- `POST /api/gallery` 接收 `{author, piece, showBack}`。署名不校验真实身份，长度 1 到 32 个字符。只有 `showBack` 为布尔值 `true` 时才保留题字、落款与笔迹。使用单独的公开署名，避免把隐私写到标题里。
- 成功响应包含 `entry` 和该作品独有的 `token`。保存好撤展密钥。数据库只存摘要，服务端无法找回原密钥。
- `DELETE /api/gallery` 传 `{id, token}` 即可撤展。撤展不会删除其他人已保存的副本。
- `POST /api/gallery/report` 传 `{id}` 标记需要站长检查的作品。重复举报只保留首次时间。作品不会因此自动下架。
- 写请求均使用 `Content-Type: application/json`。请求体上限 128 KiB。每个来源在每 10 分钟的固定窗口内，限参展 15 次、举报 20 次、凭密钥撤展 45 次。限流表只写入按窗口轮换的来源摘要，过期记录在后续写入时清理。公开部署仍应在入口控制异常流量。

## 站长巡查

把随机密钥放入服务端的 `GALLERY_ADMIN_TOKEN` 环境变量。不要写在前端或源码仓库里。以下 Bash 示例假设你已在受信任的本机终端设置相同变量，并正在检查本地实例。

```bash
base=http://127.0.0.1:3000
curl --silent --show-error --fail \
  -H "Authorization: Bearer ${GALLERY_ADMIN_TOKEN}" \
  "${base}/api/gallery?reported=1"
```

核对作者、作品内容和举报时间 `reportedAt` 后，需要下架的条目可以用管理员身份执行删除。此操作会从该实例移除作品。请把下面的示例编号换成核实过的作品编号。

```bash
curl --silent --show-error --fail -X DELETE \
  -H "Authorization: Bearer ${GALLERY_ADMIN_TOKEN}" \
  -H 'Content-Type: application/json' \
  --data '{"id":"替换成作品编号"}' \
  "${base}/api/gallery"
```

## 测试

`node --test tests/gallery.test.mjs` 只使用内存数据库和临时文件。测试覆盖匿名送展、私密背面过滤、作品撤展、举报与管理员处理、分页、限流、输入检查和数据库重开。
