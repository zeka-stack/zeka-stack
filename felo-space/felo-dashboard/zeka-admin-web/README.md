# Zeka Admin Web

基于 [Ant Design Pro](https://github.com/ant-design/ant-design-pro)（v6 / Umi Max）改造的后台管理前端，对接 [zeka-admin](../zeka-admin) 后端（默认 `http://localhost:8080`）。

## 改造点（相对原版 ant-design-pro）

| 文件 | 说明 |
| --- | --- |
| `config/proxy.ts` | dev 代理 `/api/**` → `http://localhost:8080`（同源，无 CORS） |
| `config/routes.ts` | 精简为：登录 / 欢迎页 / 系统管理-用户管理 / 404 |
| `src/services/zeka/api.ts` | 后端 API 封装（登录/当前用户/用户 CRUD），`Result<T>` 结构 |
| `src/requestErrorConfig.ts` | 请求拦截附带 `Authorization: Bearer <token>`；响应拦截适配 `Result`（`success=false` 统一抛错，`B.A-40001` 归一化为 401 清 Token 回登录页） |
| `src/pages/user/login/index.tsx` | 重写为精简账号密码登录（对接 `/api/auth/login`，Token 存 `localStorage['zeka-admin-token']`） |
| `src/pages/system/user/index.tsx` | 用户管理页：ProTable 分页/搜索 + 新增/编辑/启停/重置密码/删除 |
| `src/components/RightContent/AvatarDropdown.tsx` | 登出对接 `/api/auth/logout` 并清除本地 Token |
| `src/locales/{zh-CN,en-US}/menu.ts` | 新增 `menu.system` / `menu.system.user` 菜单文案 |

## 启动

```bash
# 先启动后端(zeka-admin, 8080)
pnpm install
pnpm dev        # http://localhost:8000, MOCK=none, /api 走代理
```

默认账号：**admin / admin123**。

## 约定

- 后端分页：请求 `page`/`limit`，返回 MyBatis Plus `IPage{records, total, ...}`
- 状态枚举：查询参数传 `ON`/`OFF`，列表返回 `{value: boolean, desc: string}`
- 统一响应：`{code, success, data, message, traceId}`，成功码 2000
- Token 失效（请求返回 `B.A-40001`）自动清除本地登录态并跳转登录页

原版 ant-design-pro 的文档见 [README.zh-CN.md](./README.zh-CN.md) 与 [docs](./docs)。
