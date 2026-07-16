# 槐安路17号

一款基于 Vue 3、TypeScript 和 Vite 的规则怪谈推理游戏原型。玩家需要在午夜前探索房屋、整理线索，并找出隐藏住户的杀人规律。

## 当前玩法

- 8个房间，仅显示玩家当前所在区域的实时内容。
- 3名按照时间移动的NPC。
- 3套受控随机规则包：连续回答、不同房间相遇、保管物归还。
- 核心线索在早期、中段和二楼分层生成，虚假守则、干扰线索与NPC初始路线随案件种子变化。
- 玩家必须亲自观察一次规则异常、校订错误守则，并组合怪物、触发行为和成立条件。
- 理智、时间、本地自动存档、调查笔记和多种结局。
- 相同案件编号可以复现完全相同的谜题。

## 本地运行

```bash
npm install
npm run dev
```

运行测试和生产构建：

```bash
npm test
npm run build
```

## GitHub Pages

项目已包含 `.github/workflows/deploy-pages.yml`。将仓库推送到 GitHub 后：

1. 在仓库 `Settings → Pages` 中将 Source 选择为 `GitHub Actions`。
2. 推送到 `main` 分支，工作流会自动测试、构建并发布 `dist`。

Vite 使用相对资源路径，因此项目页和用户主页两种 GitHub Pages 地址均可正常加载。

## 内容扩展

房间、NPC、线索和规则包集中在 `src/game/content.ts`。游戏规则计算位于 `src/game/engine`，Vue 组件不直接实现杀人条件。新增关卡时应继续保持内容数据、规则引擎与界面三层分离。
