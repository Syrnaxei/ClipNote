## 提交格式

```text
<type>(<scope>): <描述> 
```

commits 描述使用中文，scope可省略。使用英文冒号，冒号后空一格；描述说明具体改变及目的。

the highlights:

Commit after every set of changes. Don't batch; small reviewable commits are the norm.

Suggested commit style:

```text
feat(service): 支持包含上限的加减法题目生成
fix(viewmodel): 使用可观察题目列表通知界面刷新
docs(wiki): 补充CLI参数和GUI启动说明
```

## 类型与范围

常用scope：model、service、viewmodel、ui、cli、app、makefile、docs。scope与修改模块对应。

## 暂存与提交

保持一条提交聚焦一个逻辑改动。沿用项目约定，使用明确路径或git add -p分批暂存。

提交前检查暂存区，仅包含本次改动；相关实现和对应测试一起提交。文档、构建脚本与功能代码若服务于不同目的，分别提交。
