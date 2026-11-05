## 提交格式

```text
<type>(<scope>): <描述> 
```

使用中文，scope可省略。使用英文冒号，冒号后空一格；描述说明具体改变及目的。

The commit policy
the highlights:

Commit after every set of changes. Don't batch; small reviewable commits are the norm.

Suggested commit style:

```text
feat(service): 支持包含上限的加减法题目生成
fix(viewmodel): 使用可观察题目列表通知界面刷新
docs(wiki): 补充CLI参数和GUI启动说明
```

## 类型与范围

| 类型     | 用途                         |
| -------- | ---------------------------- |
| feat     | 新增功能                     |
| fix      | 修复缺陷                     |
| docs     | 文档变更                     |
| style    | 格式、命名等不改变行为的调整 |
| refactor | 保持行为的结构重构           |
| perf     | 性能优化                     |
| test     | 测试代码                     |
| build    | Go依赖、makefile及构建配置   |
| ci       | 持续集成配置                 |
| chore    | 其他维护                     |
| revert   | 回退已有提交                 |

## 暂存与提交

保持一条提交聚焦一个逻辑改动。沿用项目约定，禁止使用git add .一键暂存全部改动；使用明确路径或git add -p分批暂存。

提交前检查暂存区，仅包含本次改动；相关实现和对应测试一起提交。文档、构建脚本与功能代码若服务于不同目的，分别提交。

## 提交前检查