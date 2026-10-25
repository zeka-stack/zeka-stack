# Felodata Dashboard

Zeka Stack **统一认证体系的第一个业务接入样板**（原 zeka-admin 单体后台改造而来）。自身无数据库、无认证代码——登录与用户数据分别由 domi-auth（8081）与 domi-ums（8082）承担，本服务只保留业务接口。

## 架构位置

```
前端(8000) ──proxy──┬─ /api/auth/**   → domi-auth(8081)   统一认证
                    ├─ /api/users|roles|menus|clients/** → domi-ums(8082) 用户中心
                    └─ /api/**        → 本服务(8080)      业务接口(SDK 验签保护)
```

## 认证接入方式（其他业务服务照抄）

1. 依赖 `domi-auth-spring-boot-starter` + `cubo-security-spring-boot-starter`
2. 配置与 domi-auth 一致的 `zeka-stack.auth.signing-key`、本应用 `client-id`、放行名单
3. 接口直接声明 `CurrentUser` 参数取当前用户（SDK 已写入上下文与 request attribute，复用 cubo-rest 注入体系）

## 启动

```bash
# 依赖链: MySQL(容器) → domi-ums(8082) → domi-auth(8081) → 本服务(8080)
JAVA_HOME=$(/usr/libexec/java_home -v 21) ./mvnw spring-boot:run
```

默认账号在 domi-ums：**admin / admin123**（登录接口在 domi-auth：`POST /api/auth/login`）。

## 接口

| 方法 | 路径 | 说明 | 认证 |
| --- | --- | --- | --- |
| ANY | `/api/dashboard/info` | 服务信息（受 SDK 验签保护，演示 `CurrentUser` 注入） | 是 |
| GET | `/api/dashboard/public/ping` | 公开信息（放行名单内） | 否 |

测试：`./mvnw test -Dmaven.test.skip=false -DskipTests=false`（装配冒烟测试）。

## 已知适配点（pom 内注释同）

- 父链 `spring-boot-maven-plugin` 解析到 Boot 4 RC，显式锁 3.5.4；
- `arco-container-maven-plugin` 的 dockerfile 生成对本服务 YAML 结构敏感，已显式关闭。
