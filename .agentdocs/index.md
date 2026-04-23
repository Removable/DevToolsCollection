## 产品文档

## 前端文档

## 后端文档

## 当前任务文档
`workflow/260423-ui-redesign.md` - UI 重设计设计文档（清新活力 + 轻点缀 + 扁平），定义配色/字体/圆角/微动效规范与分阶段 TODO
`workflow/260423-ui-redesign-plan.md` - UI 重设计实施计划，按 7 阶段拆解可直接执行的代码步骤

## 全局重要记忆
- 前端主项目位于 `src/dev-tools-collection-web`
- 技术栈：React 19、TypeScript 5.9、Vite 7、TanStack Router、Tailwind CSS v4、shadcn/ui、i18next
- 前端验证基线：在 `src/dev-tools-collection-web` 目录执行 `pnpm lint`、`pnpm build`；当前尚未引入测试框架
- `src/routeTree.gen.ts` 为 TanStack Router 自动生成文件，不应手动修改
- 复杂跨模块任务应先在 `.agentdocs/workflow/` 中沉淀设计、范围和 TODO，再进入实现阶段
