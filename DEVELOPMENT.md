# Get Cheap GPT 的公开榜单

[正式网站](https://getcheapgpt.dev/) · [模型资料](https://getcheapgpt.dev/models/) · [官方订阅价](https://getcheapgpt.dev/official-prices/) · [榜单数据](https://getcheapgpt.dev/rankings.json)

这里提供中文 Astro 榜单、型号搜索和七日实测记录。列表、选择面板和选站工具与正式站共用前端实现。模型详情和订阅价格链接到正式站。自建副本默认禁止搜索引擎收录，不含运营统计和用户登录。

## 在自己的环境中使用

使用 Node.js 24 和 Bun 1.3.14。在仓库根目录执行以下命令。

```sh
bun install
bun run build
```

生成的静态文件在 `dist/`，可由静态主机提供。无需数据库和密钥。默认使用仓库中的 `snapshot.json`。头像和横幅读取公开网址，断网不影响文本榜单。

## 更新数据

```sh
bun run refresh
bun run build
```

数据来自本站已发布的 `rankings.json`。每日快照记录归档日期，`boards[].generatedAt` 是相应公开榜单的生成时间。分组有实测且至少三个样本才会显示。不同日的型号、站点以及分组可能变化，缺少的测量保持空白。可用率和稳定性以万分之一为单位。费用估算按输入输出计算，未计入缓存及其他费用。

正式站每天北京时间 20:50 尝试重建。此仓库每天北京时间 21:17 和次日 00:17 检查更新，使用 GitHub Actions 的 schedule 和手动运行入口。定时任务可能延迟。检查失败保留上一版，数据未变不创建提交。工作流按仓库限定写入路径，推送前检查快照和 README 一致性。

## 许可与来源

代码使用 MIT 许可。数据按 [公开数据许可](https://creativecommons.org/licenses/by/4.0/) 所列范围使用 CC BY 4.0。第三方商标、头像及外部素材不在代码许可范围内。引用时保留原始来源、批次与日期。原榜可能包含合作档位和运营加分，部分外链含返佣。仓库不接受 API 密钥、访问日志或客户请求内容。
