# Zeka Stack 生产可用整改 Checklist

建立日期：2026-10-28。最近更新：2026-11-09。

来源：对《Zeka Stack 生产可用改进建议》及三份附录的二次复核。本清单按复核后的结论整理，不直接照单接收原报告；原文中与当前代码、框架行为或验证证据不一致的地方，已在对应条目中标明。

## 使用规则

1. 每个 `- [ ]` 条目都是一个可独立验收的整改项。
2. 只有当该条目的全部验收标准通过后，才能把 `[ ]` 改为 `[x]`。
3. 条目勾选后，应在文末“处理记录”中补充提交、测试报告、构建记录或 PR 链接。
4. `结论` 使用四类标记：
   - `确定成立`：源码、配置或最小验证直接支持该问题；
   - `需要修正`：问题存在，但原报告的表现、范围或建议需要调整；
   - `待验证`：有风险线索，尚缺运行或集成验证；
   - `架构取舍`：不是单纯缺陷，需要产品和使用方决策。
5. 本清单是整改计划，不表示所有问题都会在同一版本修复。P0 是相关能力上线前的硬门槛，P1 是发布与回归保障门槛，P2/P3 分阶段推进。

## 当前处理进度

2026-11-09 第八批实施与定向回归完成。顶层整改项共 70 项：已完成 19 项，部分完成 1 项，暂缓 1 项，其余 49 项待处理。`P0-08` 为不整改决策，不计入这 70 项。

| 条目 | 状态 | 本轮结果 / 剩余事项 |
| --- | --- | --- |
| P0-01 JWT 身份链路 | 已完成 | 内置验签服务、Claims 构造、用户模型初始化和日志脱敏通过回归 |
| P0-02 全局参数注入 | 已完成 | 默认关闭，共用业务身份服务，所有参数读取入口使用可信身份 |
| P0-06 敏感字段加密 | 已完成 | SQL 执行后恢复实体，成功、异常、重复保存及 JDBC 读写通过回归 |
| P0-07 环境与安全默认值 | 已完成 | 两阶段验收通过：环境识别、诊断开关、响应脱敏，以及全环境全表写入保护、Actuator 最小暴露、显式 CORS 策略；保留业务配置入口 |
| P0-10 雪花 ID | 部分完成 | 强制显式节点配置，跨 JVM 不同节点及正常重启已验收；外部冲突发现、重启叠加时钟回拨仍待完成 |
| P0-11 Kafka 容器注册 | 已完成 | 复用原生工厂，嵌入式 Kafka 消费与容器启停通过回归 |
| P0-12 RocketMQ 配置与生命周期 | 已完成 | 读取原生 NameServer 配置，真实 broker 消费、启动失败释放和 Spring 关闭后 consumer 状态通过回归 |
| P0-13 消费异常 | 已完成 | 消息键/traceId 传递、并发失败摘要脱敏及真实 RocketMQ 重投/死信/offset 已验收 |
| P0-14 消息上下文隔离 | 已完成 | 并发交错下业务方法及错误回调持有各自消息上下文，注册上下文不再保存消息 |
| P0-15 请求体缓存上限 | 已完成 | 默认 1 MiB，超限 413；上传和表单透传，缓存开关、排除路径、读取边界及完整过滤器链通过回归 |
| P1-01 配置监听器装配 | 已完成 | 无 runner 正常启动，默认/业务 runner 定制后启动一次，真实 Launcher 自动配置组合通过回归 |
| P1-02 异常处理器参数 | 已完成 | 三种异常的真实 MVC 分派、返回 code/message 和日志均通过回归 |
| P1-03 Jakarta 错误分发 | 已完成 | 标准错误属性及回退修复；真实 Undertow 验证默认/自定义路径下 JSON/HTML 的 404、405、500 |
| P1-04 字典缓存与预热 | 已完成 | 缺省 memory 与预热装配生效，修复 Jakarta 注入；真实服务查询 Mapper 边界并填入缓存，none 和关闭预热不查询 |
| P1-05 Druid 接入与默认策略 | 已完成 | Boot 3 starter/core 对齐 1.2.27，真实 JDBC 默认拒绝多语句，Jakarta 监控页面默认关闭；显式配置与业务 Bean 优先 |
| P1-06 Bean 覆盖策略 | 已完成 | 默认同名冲突启动失败，显式 true 可兼容覆盖，条件 Bean 退让及原生覆盖日志通过验收 |
| P1-07 网络偏好 | 已完成 | 移除两处固定网段默认值，选址遵守显式规则；独立 JVM 与受控 OS 边界验证选址结果、失败诊断和配置入口 |
| P1-08 租户填充日志 | 已完成 | 独立 JVM 的真实 debug 日志不再输出实体内容，既有填充规则保持一致 |
| P1-10 SPI 增量生成 | 已完成 | 无变化接口不再中断后续生成，真实 javac 连续编译和 ServiceLoader 验证多接口、已有及手工实现保留 |
| P1-15 内置 SPI 资源 | 已完成 | 资源名/实现名修正，内置工厂与 JDK 17 编译器实际可用，业务资源、默认别名和 Spring Bean 扩展通过回归 |
| P0-03 HTTP 证书校验 | 暂缓 | 用户明确本轮不处理；候选清单第 4 项指本项，与 P0-04 无关 |

## 复核基线

- 核心仓库分支：`feature/ai-native`。
- 复核时核心提交：
  - `arco-supreme`: `9aec6a7`
  - `arco-builder`: `c3fbe21`
  - `arco-processor`: `80d3670`
  - `arco-maven-plugin`: `70af91c`
  - `blen-kernel`: `7ad0576`
  - `cubo-starter`: `ddb4834`
- 原附录 C 记录的 `cubo-starter` 提交为 `8ff6fd3`，该提交不在当前本地历史中；本清单按当前源码复核。
- 已做的隔离验证：
  - JJWT 0.12.6 下 `Jwts.claims().build().putAll(...)` 会因 Claims 不可变而失败；
  - Hutool 5.8.36 下每次新建 `Snowflake` 连续调用 10,000 次只得到 7 个唯一 ID；
  - Spring Environment 激活 `prod,mysql` 时，`@Profile("!prod")` 判定为 false。
- 初次复核未做完整 Maven 构建、全量测试、数据库/MQ/K8s 连接和生产部署验证。本轮已补充目标模块的 Maven 定向验证、H2 数据库读写和嵌入式 Kafka 消费，具体证据见文末；仍未验证完整生产环境。

## P0：安全与数据正确性硬门槛

### P0-01 JWT 身份链路统一验签并修复当前认证失败

- [x] **P0-01 统一 JWT 身份解析和验签链路**
  - 状态：2026-10-28 已完成；测试通过，已提交至 `blen-kernel c2f3cd2`、`cubo-starter 5f8fd8e/f114e71`。
  - 实施结果：
    - `CurrentUserService` 的默认方法不再从未验签 payload 建立身份；应用自定义 Bean 仍优先生效；
    - 新增 `JwtCurrentUserService`，使用 HMAC 密钥验签，拒绝无签名、过期、未生效及缺少 `exp` 的令牌；配置 issuer/audience 后严格校验；
    - 内置 JWT 服务通过 `zeka-stack.rest.jwt.enabled=true` 显式启用，仅启用且未被业务 Bean 替代时要求有效密钥；
    - Claims 在 builder 阶段填充，修复不可变 Claims 的 `putAll` 异常；
    - 修复 `AuthorizationUser` 静态占位 token 使用弱密钥导致类初始化失败的问题；占位值仅用于公开接口，不能用于通过认证；
    - 工具类日志只记录异常类型，内置身份服务不输出令牌或携带令牌内容的异常消息。
  - 结论：确定成立；原报告“伪造任意 token 都能通过”需要修正。
  - 问题：
    - `CurrentUserService` 默认走 `JwtUtils.PlayGround.getUser`，该路径只解码 payload，不验签；
    - 当前 JJWT 0.12.6 中 `Jwts.claims().build()` 返回不可变 Claims，`putAll` 抛异常后被吞掉，导致正常 token 也可能认证失败；
    - 注释声称验签和检查有效期，与实现相反；
    - 错误日志会输出完整 token。
  - 涉及模块：
    - `blen-kernel/blen-kernel-auth`
    - `cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-core/cubo-rest-servlet`
  - 修复方案：
    - 建立唯一的可信用户令牌解析入口，签名、算法、有效期、issuer、audience 的校验规则一次定义；
    - 修复 Claims 构造方式，不得通过不可变对象拼接；
    - 认证能力启用但缺少必要签名配置时启动失败，不走无验证回退；
    - 更新注释并移除 token 全文日志，日志只保留安全摘要或 traceId；
    - 明确无过期时间用户令牌是否可接受，默认应拒绝。
  - 验收标准：
    - 新增伪造签名、篡改 payload、过期、错误 issuer/audience、无过期时间 token 的回归测试；
    - 有效 token 能取得当前用户；
    - 启用认证但缺少必要配置时应用启动失败；
    - 日志和测试输出不包含完整 token。

### P0-02 全局参数注入与身份解析一致

- [x] **P0-02 修复全局参数过滤器的默认开启条件和旁路解析**
  - 状态：2026-10-28 已完成；测试通过，已提交至 `cubo-starter f114e71`。
  - 实施结果：
    - 自动配置默认关闭，显式 true 才注册；
    - 通过构造器接收同一个 `CurrentUserService`，每次过滤请求只调用一次身份解析；
    - `getParameter`、`getParameterValues`、`getParameterNames`、`getParameterMap` 使用一致的身份参数视图，客户端值不能覆盖可信 userId/tenantId；
    - 匿名普通参数请求正常传递；无可信身份却读取或提交保留身份参数时抛出授权错误，不引入全局强制鉴权策略。
  - 结论：确定成立。
  - 问题：
    - 属性默认值是关闭，但自动配置条件 `matchIfMissing=true`，未配置时实际开启；
    - 过滤器直接调用 `JwtUtils.PlayGround.getUser`，绕过使用方自定义的 `CurrentUserService`；
    - 注入的 userId、tenantId 必须来自已验证身份，不能来自未验签 payload。
  - 涉及模块：
    - `cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-core/cubo-rest-servlet`
    - `cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-autoconfigure`
  - 修复方案：
    - 条件默认值与属性默认值保持一致，默认关闭；
    - 过滤器复用同一个可信身份解析入口；
    - 认证失败时不注入身份参数，返回明确授权错误。
  - 验收标准：
    - `ApplicationContextRunner` 覆盖未配置、显式 true、显式 false、自定义 `CurrentUserService` 四种场景；
    - 伪造 token 不能注入任意 userId/tenantId；
    - 有效 token 的注入值与 `@TokenRequired` 认证结果一致。

### P0-03 HTTP 客户端默认启用证书与主机名校验

- [ ] **P0-03 移除 HTTP 客户端信任任意证书的默认行为**
  - 状态：暂缓。2026-10-28 用户明确候选清单第 4 项先不处理，本轮未修改 HTTP 客户端。
  - 结论：确定成立。
  - 问题：默认 GET/POST 路径使用 TrustAll 策略和 NoopHostnameVerifier，存在中间人攻击风险；连接池每次请求新建并销毁，容量上限不是实际连接数。
  - 涉及模块：
    - `blen-kernel/blen-kernel-common`
  - 修复方案：
    - 默认使用 JVM/CACerts 证书校验和主机名校验；
    - 连接池按客户端配置复用；
    - 信任任意证书只能作为显式测试选项，不随生产工具包默认暴露。
  - 验收标准：
    - 有效证书 HTTPS 请求成功；
    - 自签、过期、域名不匹配证书均失败；
    - 显式 insecure 选项必须命名清晰且默认关闭；
    - 增加连接池复用或资源释放测试。

### P0-04 删除可用默认密钥并安排历史数据迁移

- [ ] **P0-04 清理固定默认密钥、口令和可用数据库凭据**
  - 关联进展：第七批 P1-05 已删除 Druid 监控默认账号口令并默认关闭页面；本条的其他密钥、生成器凭据、历史数据迁移和轮换仍待专项处理，不据此勾选整项。显式开启监控后的认证与访问控制仍由业务配置决定。
  - 结论：确定成立；原报告将 Jasypt 常量归属写成 cubo-starter 需要修正，该常量当前在 blen-kernel-common。
  - 问题：
    - Jasypt 主密码存在固定默认值；
    - MyBatis 敏感字段 AES key 存在源码默认值；
    - Druid 监控台曾存在固定账号口令，第七批已移除（P1-05）；
    - 生成器主资源包含 root 账号和明文密码。
  - 涉及模块：
    - `blen-kernel/blen-kernel-common`
    - `cubo-starter/cubo-mybatis-spring-boot`
    - `blen-kernel/blen-kernel-generator`
  - 修复方案：
    - 启用相关功能时要求外部提供密钥或凭据，缺失即启动失败；
    - 未启用监控台、字段加密等功能的应用不被无关配置阻断；
    - 生成器改为模板或显式输入，不带可连接凭据；
    - 对已公开默认值输出轮换和迁移指引。
  - 验收标准：
    - 未配置必要密钥时对应功能启动失败，错误信息说明配置名；
    - 已配置密钥时功能可用；
    - 新增扫描测试防止源码主资源重新引入可用口令；
    - 提供旧字段密文的解密迁移方案和回滚方案。

### P0-05 修复密码摘要与敏感字段加密安全边界

- [ ] **P0-05 替换弱密码摘要并设计密文格式迁移**
  - 结论：确定成立；自定义盐不等于默认盐时现有 matches 无法通过，原报告需限定条件。
  - 问题：
    - 密码使用 MD5 加固定盐；
    - 自定义盐 encode 的结果没有对应 matches 逻辑；
    - AES 使用固定 IV 和 CBC，没有消息认证。
  - 涉及模块：
    - `blen-kernel/blen-kernel-auth`
    - `blen-kernel/blen-kernel-common`
  - 修复方案：
    - 新口令使用 BCrypt、Argon2 或 Spring Security Crypto 的适配实现；
    - 旧口令仅支持一次性验证后迁移或明确兼容窗口；
    - 通用敏感数据加密引入带版本号、随机 IV 和认证的格式；
    - 确认哪些业务字段需要等值查询，再单独设计确定性加密或盲索引，不复用通用加密格式。
  - 验收标准：
    - 新旧口令迁移路径有测试；
    - 篡改密文解密失败且不产生部分明文副作用；
    - 同一明文两次加密的随机 IV 不同；
    - 等值查询方案单独说明安全边界并有集成测试。

- [x] **P0-06 敏感字段加密不得原地修改调用方实体**
  - 状态：2026-10-28 已完成；测试通过，已提交至 `cubo-starter 561d836`。
  - 实施结果：
    - 在同步 Executor 执行期间临时转换敏感字段，并在 `finally` 中恢复原值，不把密文遗留给调用方；
    - 保留原实体对象，因此 MyBatis 生成主键及非敏感审计字段的回填不会因实体替换丢失；
    - 支持 insert/update、继承字段、参数 Map、集合和数组；同一实体的参数别名按对象身份去重，防止重复加密；
    - H2 实际读写验证了数据库存储密文、调用返回后实体为明文、查询后解密正确；异常和重复保存路径也通过回归。
  - 边界：本次保留现有 AES 密文格式，不涉及 P0-05 的密码摘要或加密算法迁移；不支持多个线程同时复用同一个可变实体执行写入。
  - 结论：确定成立。
  - 问题：拦截器直接反射修改传入对象，调用方继续使用的对象可能变成密文，重复保存可能再次加密。
  - 涉及模块：
    - `cubo-starter/cubo-mybatis-spring-boot/cubo-mybatis-spring-boot-core`
  - 修复方案：
    - 使用 MyBatis 类型处理器、参数副本或仅在数据库边界转换；
    - 保证对象语义在 Service 层保持明文；
    - 处理 insert、update、null、复用对象和重复保存场景。
  - 验收标准：
    - 保存后原实体敏感字段仍为明文；
    - 数据库收到密文；
    - 同一实体连续两次保存不产生双重加密；
    - 查询后解密结果正确。

### P0-06 环境判定与生产安全默认值

- [x] **P0-07 修复环境识别和生产安全默认值**
  - 状态：2026-11-04 两阶段完成。第一阶段提交 `blen-kernel f4262e1`、`cubo-starter 3a0276d`；第二阶段按问题提交 `cubo-starter ae267aa`（全表写入）、`0e470b5`（Actuator）、`20c6d74` 与 `blen-kernel 57a642e`（CORS）。
  - 第一阶段已完成：
    - `ZekaEnv.of` 从完整激活列表识别部署环境，支持 `prod,mysql`、`production`；不同部署环境冲突时报错，未知/默认环境返回新增的 `UNKNOWN`（INFO），不再回退 DEV；
    - `ConfigKit` 保留 Spring 原始激活列表，不再写回单个 JVM profile；`isProd()` 能识别组合 profiles 与别名；
    - 新增 `zeka-stack.web.error.include-details`，默认 false；只有显式 local/dev 且显式 true 时提供开发诊断，生产、测试、预演、默认和未知环境不能开启；
    - Servlet/Reactive 内置异常响应不再整包复制原始请求头和参数，Reactive 错误消息的路径不包含查询串；业务错误码和公开业务消息保留，traceId 沿用原有能力；
    - 自动配置与 Reactive 处理器使用所属上下文计算策略；修复完整 WebFlux 配置组合中重复注册编解码器的问题，复用原生编解码器；
    - 默认隐藏内部错误正文，服务端保留内部异常日志；保留 Reactive 的 `S.G-` 错误码前缀及原有 HTTP 200 约定。
  - 第一阶段验证：新增环境分类 17/17、MVC 响应 20/20、Servlet 装配 18/18、Reactive 实际序列化响应 13/13、完整 WebFlux 配置组合 4/4，合计 72 项；真实 Undertow 错误分发再次通过；第五批联合定向回归 149/149。
  - 第二阶段已完成：
    - [x] 全环境默认启用 BlockAttack，属性默认值与装配一致；保留 `zeka-stack.mybatis.enable-sql-explain-interceptor=false`，仅关闭框架默认 Bean，业务自定义拦截器仍参与执行。
    - [x] Actuator 启动 SPI 全环境默认仅暴露 health，详情为 `when-authorized`，Git 为 `simple`；移除非生产字符串判断及默认强制启用 env，业务显式 `management.*` 配置优先。
    - [x] Servlet CORS 默认关闭；通过 `zeka-stack.web.cors.enabled`、`allowed-origins`、`allow-credentials` 显式选择，凭据默认 false；开启但缺少有效来源或任意来源加凭据时启动失败。业务 `CorsFilter` 或 `FilterRegistrationBean<CorsFilter>` 优先。
  - 第二阶段验证：真实 H2 Mapper 写入保护 13/13、Servlet/Reactive 真实 HTTP 的 Actuator 24/24、CORS 装配与真实过滤器请求处理 28/28；本批新增 65 项，既有 149 项再次通过，最终联合定向回归 214/214，22 份新报告与日志一致。
  - 接入变化与边界：原先开发环境自动返回错误详情或自动允许跨域的调用方需显式配置；手动构造 ErrorAttributes 时应使用 `ConfigKit.isErrorDetailsEnabled(environment)` 计算诊断布尔值。全表写入保护只覆盖该 MyBatis Plus 拦截链中的 UPDATE/DELETE，不覆盖原生 JDBC、脚本、TRUNCATE 或条件范围的业务正确性；合法整表维护由业务显式选择。Actuator 暴露列表不控制 `/request-urls` 等普通业务路由，仍由 P0-09 跟踪，访问控制由业务方负责。本项未新增鉴权、消息跨线程追踪或任意正文脱敏；Reactive 共享诊断 DTO 的 Servlet 类型依赖边界见第五批验证说明。
  - 结论：确定成立；`prod,mysql` 会导致所有 `@Profile("!prod")` 开发的判断需要修正，Spring Profile 与自定义判断要分开验收。
  - 问题：
    - `ZekaEnv.of` 未识别环境时回退 DEV；
    - 另一配置解析分支可能拒绝多个 profile；
    - 非生产分支会返回请求头、参数、堆栈；
    - Actuator 非生产默认暴露 `*`，health 详情默认 always；
    - 生产默认没有 BlockAttack 全表更新拦截；
    - CORS 使用允许所有来源且携带凭据的开发配置。
  - 涉及模块：
    - `blen-kernel/blen-kernel-common`
    - `blen-kernel/blen-kernel-web`
    - `cubo-starter/cubo-endpoint-spring-boot`
    - `cubo-starter/cubo-mybatis-spring-boot`
    - `cubo-starter/cubo-rest-spring-boot`
  - 修复方案：
    - 引入显式 dev-mode 或安全模式，不用未知环境回退开发模式；
    - 生产与未知环境默认安全；
    - 响应永不回显 Authorization、Cookie 等请求头，堆栈仅在显式开发模式返回；
    - CORS 默认关闭或白名单，不再默认所有来源加凭据；
    - Actuator 默认最小暴露，health 详情默认授权后显示；
    - BlockAttack 默认全环境启用，合法批量操作提供受控例外。
  - 验收标准：
    - 覆盖 `prod`、`prod,mysql`、`production`、未知环境、默认环境；
    - 生产与未知环境异常响应不含请求头、Cookie、堆栈；
    - 默认 CORS 不允许任意来源加凭据；
    - 默认全表 update/delete 被拦截，白名单或显式配置可解释例外。

### P0-07 内置接口与文档默认最小暴露

### P0-08 字典管理接口访问控制（不作为框架缺陷处理）

- 状态：**不整改；访问控制由业务方、网关或部署层负责。**
- 结论：需要修正。字典组件提供业务接口本身不是缺陷；框架不应替业务方内置额外鉴权策略，也不应默认关闭业务明确引入的组件能力。
- 处理说明：
  - 保留 `P0-08` 编号作为决策记录，避免后续审计重复上报；
  - 组件文档只需说明这些接口会被注册，以及部署方必须把管理类路由纳入自身访问控制策略；
  - 本项不计入待修复 checklist。

- [ ] **P0-09 收敛内置信息接口和接口文档默认暴露**
  - 结论：管理接口确定成立；接口文档生产可达性为待验证。
  - 问题：
    - `/request-urls` 暴露应用映射；
    - `/warmup` 当前仅校验并回显 DTO，风险低于管理写接口，但仍应限制；
    - 自定义 Knife4j 配置类关闭不等于 Springdoc 端点关闭，默认 SPI 还设置 `knife4j.production=false`。
  - 涉及模块：
    - `cubo-starter/cubo-endpoint-spring-boot`
    - `cubo-starter/cubo-openapi-spring-boot`
  - 修复方案：
    - 信息接口默认关闭，开启时绑定授权；
    - OpenAPI 与 UI 端点只在显式开发或授权模式暴露；
    - `/warmup` 若无实际预热逻辑，先不默认注册。
  - 验收标准：
    - 默认安全模式下 `/request-urls`、`/warmup`、OpenAPI 均不可访问；
    - 显式开发模式可访问；
    - 生产开启文档时必须通过授权测试。

### P0-08 雪花 ID 唯一性

- [ ] **P0-10 修复雪花 ID 生成器重复问题**
  - 状态：2026-10-29 部分完成；进程内复用提交至 `blen-kernel c3a9dfa`，显式节点配置及跨 JVM 验证提交至 `blen-kernel fdd58fc`。保留未勾选以跟踪剩余跨实例保障。
  - 已完成：
    - 按 workerId/regionId 缓存并复用生成器，默认与显式 API 在同一节点共用序列状态；
    - 默认 API 必须同时配置 JVM 系统属性 `zeka-stack.snowflake.worker-id`、`zeka-stack.snowflake.data-center-id`，取值范围均为 0 到 31，在默认节点首次初始化时读取；
    - 第三批移除 IP/主机名取模逻辑，缺失、空白、非整数或越界配置在首次调用时明确失败；显式参数 API 不依赖默认配置；
    - 连续 10,000 次和并发 100,000 次生成无重复；默认与显式 API 混合调用通过回归；
    - 沿用当前 Hutool 的时钟策略：默认小于 2,000ms 的回拨沿用上次时间戳，达到容忍范围则拒绝生成；已用模拟 60 秒回拨验证拒绝行为；
    - 独立 JVM 验证 9 组非法/缺失配置、显式 API 无默认配置仍可用、两个不同节点各生成 10,000 个 ID 无重复，以及相同配置正常重启的节点位与 ID 唯一性；雪花 ID 两组回归合计 8/8。
  - 接入变化：这是已确认的兼容性变化。系统属性必须在首次调用前提供，单独配置 `application.yml` 不会生效；`blen-kernel-notify` 的无参 ID 生成路径也受此约束。首次默认节点初始化失败表现为 `ExceptionInInitializerError`，cause 指明配置项。
  - 剩余事项：
    - 尚未引入跨进程节点分配或冲突发现机制，部署方必须为并发实例分配不同的节点组合；
    - 正常重启已验收；序列及上次时间戳不跨进程持久化，重启叠加时钟回拨仍不能保证唯一，也尚未验收；
    - 本轮没有新增外部协调基础设施，不能把“显式配置不同节点”的测试当成节点冲突检测能力。
  - 结论：确定成立，已最小复现：固定节点参数连续 10,000 次调用仅 7 个唯一值。
  - 问题：
    - 每次调用新建 `Snowflake`；
    - workerId 用 IP 字符和取模，容易碰撞；
    - 两个 builder 重载都受影响。
  - 涉及模块：
    - `blen-kernel/blen-kernel-common`
  - 修复方案：
    - 按节点标识稳定持有生成器实例；
    - workerId/dataCenterId 支持显式配置或可靠分配；
    - 无法保证唯一时启动失败，不用随机数掩盖；
    - 明确 ID 时钟回拨策略。
  - 验收标准：
    - 并发生成测试无重复；
    - 相同节点重启后仍获得稳定标识或重新申请；
    - 显式 workerId 冲突可被外部协调机制发现；
    - 时钟回拨测试行为符合文档。

### P0-09 Messaging 使用前置缺陷

- [x] **P0-11 修复 Kafka 监听容器注册**
  - 状态：2026-10-28 已完成；测试通过，已提交至 `cubo-starter e5e5b79`。
  - 实施结果：
    - 延迟获取名为 `kafkaListenerContainerFactory` 的原生工厂，复用 Spring Boot 或业务提供的 broker、ack、并发、反序列化和错误处理配置；
    - 在 Kafka 自动配置之后装配；未注册 Kafka 监听器的应用不强制提供工厂，使用时缺工厂给出明确错误；
    - 移除注册链路中把具体类当成接口的错误 JDK 动态代理，端点直接绑定适配器；
    - 嵌入式 Kafka 实际完成一次消息消费，并验证容器可启动、停止；自动配置测试验证了工厂复用及 ack/auto-startup 配置。
  - 边界：本项只验收明确 `type=KAFKA` 的注册链路；RocketMQ 配置、异常传播和并发上下文的后续实施状态分别见 P0-12、P0-13、P0-14，不能据此宣称整个 Messaging 已达到生产可用。
  - 结论：确定成立；原报告遗漏该项。
  - 问题：`registerListenerContainer(endpoint, null, true)` 传入空工厂，Spring Kafka 3.3.8 源码对 factory 非空有断言。
  - 涉及模块：
    - `cubo-starter/cubo-messaging-spring-boot/cubo-messaging-spring-boot-core/cubo-messaging-kafka`
  - 修复方案：
    - 创建并复用正确的 `KafkaListenerContainerFactory`；
    - 从统一配置读取并发、ack、重试、反序列化和 broker 配置；
    - 建立真实容器注册测试。
  - 验收标准：
    - 注册监听器不抛出 factory 断言错误；
    - 使用嵌入式/Testcontainers Kafka 完成一次消费；
    - 容器生命周期可启动和停止。

- [x] **P0-12 修复 RocketMQ NameServer 硬编码**
  - 状态：2026-10-28 已完成；提交至 `cubo-starter 1b80371`。
  - 实施结果：
    - 从原生 `rocketmq.name-server` 读取并解析地址；仅在实际注册 RocketMQ 监听器时校验，缺失或空白配置给出明确错误；
    - 保留 topic、消费者组和原生注解默认配置，补齐 `RocketMQMessageListener`、消息转换器、ApplicationContext 和 `afterPropertiesSet()`；优先使用上下文提供的 `RocketMQMessageConverter`，不存在时使用原生默认转换器；
    - 注册表实现 `DisposableBean`；启动失败时移除并销毁容器，上下文关闭时释放 consumer；
    - `rocketmq-client` 和 `rocketmq-acl` 固定为当前 `rocketmq-spring-boot 2.2.3` 上游使用的 `5.0.0`，避免被 BOM 提升到不兼容的 `5.3.1`；
    - 使用测试专用 `apache/rocketmq:4.9.7` broker，在 `127.0.0.1:31976` 完成注册和真实消费，并断言 Spring 关闭后容器停止、consumer 状态为 `SHUTDOWN_ALREADY`。
  - 验证：配置缺失/空白 2/2，注册表生命周期 2/2，真实 broker 消费与关闭 1/1；整批定向回归 48/48。
  - 边界：真实验证使用本机非默认端口，不等同于远端生产环境验收；未新增统一并发配置、ACL 配置或独立重试策略。
  - 结论：确定成立；原报告遗漏该项。
  - 问题：RocketMQ 容器工厂将 NameServer 固定为 `localhost:9876`。
  - 涉及模块：
    - `cubo-starter/cubo-messaging-spring-boot/cubo-messaging-spring-boot-core/cubo-messaging-rocketmq`
  - 修复方案：
    - 从 `zeka-stack.messaging` 或原生 RocketMQ 配置读取 NameServer；
    - 缺少必要 broker 配置时启动失败；
    - 保留消费者组、topic、并发和序列化配置。
  - 验收标准：
    - 配置远端 NameServer 后不再出现 `localhost:9876`；
    - 缺配置时启动失败信息明确；
    - 使用可用测试环境完成注册和消费验证。

- [x] **P0-13 消费异常必须交还容器处理**
  - 状态：2026-10-29 已完成；异常传播提交至 `cubo-starter 129a143`，元数据传递、日志关联及 RocketMQ 失败恢复验收提交至 `cubo-starter 0cc38ff`。
  - 实施结果：
    - 错误回调正常返回后仍向上抛出原始业务异常；回调自身失败不替换原始异常；
    - 注册器使用 SLF4J，记录 type、topic、groupId、messageKey、traceId、exceptionType，不记录 payload、完整 headers 或业务异常正文；
    - 嵌入式 Kafka 使用原生 `DefaultErrorHandler` 验证两次重试后第三次成功，以及重试耗尽后进入死信、后续消息继续消费并提交 offset；
    - 共享处理器在 `KAFKA`、`ROCKETMQ` 类型下均验证了原始异常传播；
    - Kafka 发送端保留二进制 header，文本按 UTF-8 编码；接收端保留 key/header，重复 header 名称以最后一个值为准；
    - RocketMQ 接收 `MessageExt` 并保留 key/属性，业务 payload 保持 UTF-8 字符串；
    - 失败摘要优先读取本条消息的 `traceId`，其次 `X-Trace-Id`，缺失时记录 `null`；不从线程上下文读取可能残留的 traceId；
    - 真实 RocketMQ 使用测试配置验证第三次投递成功、持续失败在两次重试后进入 `%DLQ%`、后续消息继续消费和 broker 中保存的 offset；重投和死信均保留 key/traceId。
  - 验证：共享处理器 3/3，Kafka 恢复 2/2，元数据往返与两种 MQ 的并发失败日志 4/4，真实 RocketMQ 恢复 1/1；第三批联合定向回归 57/57。
  - 责任边界：错误回调只观察失败；Kafka 的 ack、重试及死信使用原生工厂策略，RocketMQ 使用原生容器和 broker 策略，消费幂等由业务方负责。
  - 第三批验收：
    - [x] 消息键、traceId 与失败日志关联；验证发送适配器、接收适配器和真实注册器创建的错误回调。
    - [x] 捕获并发运行日志，确认组件失败摘要不包含敏感 payload 或包含敏感正文的异常消息；随后处理无关联字段消息时不复用前一条字段。
    - [x] 使用真实 RocketMQ broker 单独验证重试次数、死信及 offset，未套用 Kafka 结果。
  - 验证边界：两次重试和短延迟只在测试中设置，不改变生产原生策略；本项不声明自动生成 traceId、MDC 注入或跨线程追踪，P2-01 继续独立跟踪。脱敏结论仅针对组件失败摘要；原生容器仍可能记录异常堆栈，业务异常正文和应用日志配置由使用方管理。
  - 结论：确定成立；“消息一定立即丢失”取决于容器 ack 模式，需要运行验证。
  - 问题：业务异常只输出到 `System.err`，未抛回 Kafka/RocketMQ 监听容器，无法进入统一重试或死信策略。
  - 涉及模块：
    - `cubo-starter/cubo-messaging-spring-boot`
  - 修复方案：
    - 业务异常按中间件契约抛回；
    - 使用 SLF4J 输出 topic、groupId、消息键、traceId 和异常；
    - 明确重试、ack、死信和幂等责任边界；
    - 未完成前组件文档标注不建议生产使用。
  - 验收标准：
    - 抛异常的业务监听器触发容器错误处理；
    - 重试次数、ack 和死信行为有测试；
    - 日志可关联 traceId 且不输出敏感 payload。

- [x] **P0-14 消息上下文按消息隔离**
  - 状态：2026-10-28 已完成；提交至 `cubo-starter 3c8211c`。
  - 实施结果：注册上下文仅保存中间件类型、topic、groupId，每次处理消息时创建独立 `MessagingContext`，业务方法和错误回调均收到本次上下文。
  - 验证：用同步屏障固定两条消息的并发交错，覆盖 `KAFKA`、`ROCKETMQ` 两种类型，2/2 通过；检查上下文实例、payload、监听配置及失败回调归属，并确认注册上下文未被写入消息。
  - 边界：并发测试针对两种 adapter 共用的生产基类；没有据此声称已完成真实 broker 高并发压测或新增原生元数据传递。
  - 结论：确定成立。
  - 问题：同一个 adapter 的 `MessagingContext` 被所有消息复用，并发时 message 可能互相覆盖。
  - 涉及模块：
    - `cubo-starter/cubo-messaging-spring-boot`
  - 修复方案：每条消息创建独立上下文或传递不可变消息对象，不再通过共享可变字段传递。
  - 验收标准：并发监听同一方法时每个处理调用只能看到自己的 topic、payload 和元数据。

### P0-10 请求缓存资源边界

- [x] **P0-15 限制请求体缓存大小并跳过不适合缓存的请求**
  - 状态：2026-11-02 已完成；提交 `blen-kernel e8c6ecc`、`cubo-starter 7e482c7`。
  - 实施结果：
    - `zeka-stack.web.max-cached-body-size` 默认 1 MiB，支持 DataSize，合法范围为 1..2147483646 字节；非法容量在属性绑定时失败；
    - 已知超限 Content-Length 在正文读取前拒绝，未知或低报长度最多读取上限加 1 字节；超限直接写 HTTP 413，不使用可能再次进入错误分发的 `sendError`；
    - multipart 和 URL 编码表单直接透传；参数注入和 XSS 不再隐式创建正文缓存，关闭/排除路径不会被下游重新缓存；
    - XSS 包装保留可信身份参数，修复解包后客户端伪造身份值重新出现的问题；匿名身份保护、UTF-8 reader 和 JSON 清洗通过完整过滤器链回归；
    - 正文字符串按需生成，不再常驻保存；Spring 缓存与包装器仍各有一份有界字节存储，不代表单请求总内存仅为 1 MiB，也不改变响应缓存策略。
  - 验证：新增请求体缓存 11/11、配置装配 9/9；联合已有身份回归 30/30，最终联合定向回归 62/62。
  - 接入变化：大正文需调整容量或配置排除路径；关闭/排除缓存后不再清洗 JSON 正文，仍清洗请求头和参数。直接扩展包装器的兼容变化见第四批接入说明及 REST README。
  - 结论：确定成立。
  - 问题：过滤器直接读取完整输入流并构造字符串，无大小上限，也未跳过 multipart 或大请求。
  - 涉及模块：
    - `blen-kernel/blen-kernel-web`
    - `cubo-starter/cubo-rest-spring-boot`
  - 修复方案：
    - 增加可配置最大缓存字节数，按用户确认默认 1 MiB；
    - 按用户确认，超限拒绝并返回 HTTP 413；multipart 和 URL 编码表单按原请求继续处理；
    - 有界读取正文，避免常驻保存正文的字符串副本；
    - 保留日志、异常包装和参数注入所需的最小能力。
  - 验收标准：
    - 超限 JSON 请求返回 413，恰好达到上限时可完整重复读取；
    - 文件上传不进入内存缓存；
    - 输入流计数测试证明未知或低报 Content-Length 时最多读取上限加 1 字节；
    - 缓存开关、排除路径和过滤器顺序有测试。

## P1：启动正确性、回归与发布保障

### P1-01 自动配置与错误处理

- [x] **P1-01 修复 ConfigFileWatcher 条件装配**
  - 状态：2026-11-04 已完成；提交 `blen-kernel 93b5a2f`、`cubo-starter db232a8`。
  - 实施结果：初始化器以 runner 存在为条件，且排在 Launcher 刷新自动配置之后判定；缺少 runner 不阻断启动，默认及业务 runner 先执行定制器，再启动一次。
  - 验证：`ConfigFileWatcherWiringRegressionTest` 4/4，包含无 runner、业务 runner、无定制器和真实 Launcher 默认 runner；测试使用临时配置目录并清理自身 watcher，最终联合回归再次通过。
  - 结论：确定成立。
  - 模块：`blen-kernel/blen-kernel-autoconfigure`。
  - 方案：缺省提供 runner 时保证依赖存在；使用方已有 runner 时不再创建冲突 Bean。
  - 验收：覆盖无 runner、已有 runner、自定义 customizer 三种上下文。

- [x] **P1-02 修复异常处理器参数类型**
  - 状态：2026-11-02 已完成；提交 `blen-kernel ce7b9bc`、`cubo-starter 8a4ff2a`。
  - 实施结果：分别使用 `HttpRequestMethodNotSupportedException`、`ClassCastException`、`CannotAcquireLockException`，避免 MVC 调用异常处理器时出现 `No suitable resolver`。
  - 验证：`ServletExceptionDispatchRegressionTest` 3/3；真实 MockMvc 分派验证每种异常的 code/message 和日志，最终联合定向回归再次通过。
  - 结论：确定成立。
  - 模块：
    - `blen-kernel/blen-kernel-web`
    - `cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-core/cubo-rest-servlet`
  - 方案：修正 method unsupported、class cast、lock exception 处理方法参数。
  - 验收：每种异常触发后返回预期 code/message，并保留日志。

- [x] **P1-03 替换 Boot 3 下的 `javax.servlet` 错误属性键**
  - 状态：2026-11-02 已完成；提交 `blen-kernel c620803`、`cubo-starter db2f98b`。
  - 实施结果：
    - 改用 `RequestDispatcher.ERROR_STATUS_CODE/ERROR_MESSAGE/ERROR_REQUEST_URI`；缺少容器属性时回退为 500 和当前请求 URI；
    - 修复标准错误路径对可选 handler 的空指针调用，标准分派交给 Boot 保留原始 HTTP 状态，HTML 请求继续返回 JSON；
    - 保留过滤器转发、框架异常抛给 MVC advice 和生产通用错误响应，不额外暴露生产异常详情。
  - 验证：错误属性及过滤器兼容 6/6；真实 Undertow 2/2，分别使用默认 `/error` 和自定义 `/failure`，共验证 12 次 JSON/HTML 的 404、405、500 响应，检查状态、消息、原始 URI。
  - 结论：确定成立。
  - 模块：`blen-kernel/blen-kernel-web`、`cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-core/cubo-rest-servlet`、REST 自动配置模块的真实容器回归测试。
  - 方案：改用 Jakarta Servlet 标准键或 Spring API，同时保留必要错误分发行为。
  - 验收：404、405、500 和自定义错误页均能取到状态、消息和 URI。

- [x] **P1-04 修复字典默认缓存和预加载装配**
  - 状态：2026-11-04 已完成；提交 `cubo-starter bd75275`。
  - 实施结果：未配置 cache-type 时装配 memory，未配置 preload-cache 时注册启动预热器；业务缓存 Bean 优先；none 运行时跳过预热查询，显式 false 不注册预热器。
  - 关联修复：真实预热测试复现 `DictionaryServiceImpl` 的 `javax.annotation.Resource` 在 Boot 3 下未注入 Mapper，预热异常被捕获后缓存为空；已改为 Jakarta 注入。
  - 验证：`DictionaryCacheWiringRegressionTest` 7/7，使用真实服务、缓存和预热器，只在 Mapper 数据库边界提供替身；验证缓存实际填充和查询次数，最终联合回归再次通过。
  - 接入变化：未配置 preload-cache 时现在真正执行启动预热，按需关闭可设 `preload-cache=false`；禁用缓存仍使用 `cache-type=none`。README、USAGE 与 starter Skill 已同步，鉴权仍由业务方负责。
  - 结论：确定成立；`preload-cache` 默认 true 与 Bean 条件不一致是复核补充问题。
  - 模块：`cubo-starter/cubo-dict-spring-boot`。
  - 方案：未显式配置 cache-type 时按属性默认 memory 装配；preload 默认值与条件一致；自定义缓存优先。
  - 验收：默认启动成功；memory/none/custom cache 均有上下文测试；preload 开关行为一致。

- [x] **P1-05 升级 Druid 并验证配置实际生效**
  - 状态：2026-11-04 已完成；提交 `cubo-starter 5f68f2a`。
  - 实施结果：替换为 `druid-spring-boot-3-starter`，starter/core 统一为 1.2.27；迁移自动配置包及数据源监听器的排除类名；默认启用 Spring 管理的过滤器，使绑定后的 WallConfig 进入实际池，默认拒绝多语句。
  - 兼容入口：保留原生 multi-statement-allow、filter.wall.enabled、filters 配置及业务 DataSource、WallConfig、WallFilter Bean。默认 Bean 退让，不替换业务数据源；关闭默认 WallFilter 不会删除业务自行注册或显式 filters 指定的过滤器。
  - 监控边界：页面默认关闭，不再设置固定凭据，页面关闭时不注册去广告过滤器；SQL/Web 统计采集沿用既有默认。显式开启后的凭据、allow/deny 或网关保护由业务配置决定，不新增强制鉴权逻辑。
  - 验证：JDBC 配置回归 8/8，真实 Undertow HTTP 监控回归 3/3；默认多语句拒绝且无额外写入、正常单语句可执行、显式放行/关闭及业务 Bean 生效。独立 reactor 依赖树及本次测试 classpath 仅包含新 starter/core 1.2.27，不包含旧 Boot 2 starter。
  - 结论：版本不兼容确定成立；“所有 Druid 配置全部无效”需要修正。
  - 模块：
    - `cubo-starter/cubo-boot-dependencies`
    - `cubo-starter/cubo-mybatis-spring-boot`
  - 方案：采用 Boot 3 starter；关闭多语句默认值和监控页面默认暴露；验证数据源、Jakarta 监控 Servlet、WallFilter 配置路径并保留业务定制。
  - 验收：依赖树确认无 javax Druid 自动配置；数据源创建成功；监控端点默认关闭；多语句默认被拒绝。

- [x] **P1-06 默认关闭 Bean 覆盖**
  - 状态：2026-11-04 已完成；提交 `cubo-starter 087f35e`。
  - 实施结果：删除 SubLauncherInitiation 的默认 true，恢复 Boot 同名 Bean 冲突检查；业务配置和命令行显式 true 均可兼容，MissingBean 扩展不依赖全局覆盖。
  - 验证：`BeanOverridePolicyRegressionTest` 6/6，通过真实 SpringApplication 启动验证默认失败、显式 false、两种来源的 true、无冲突正常启动及条件 Bean 退让；本次日志确认存在原生 `Overriding bean definition` INFO 记录。
  - 接入变化：依赖静默覆盖的应用需处理命名冲突或显式开启兼容属性；本次不修改 `@ZekaTest` 专用上下文加载器的既有覆盖策略。
  - 结论：确定成立。
  - 模块：`cubo-starter/cubo-launcher-spring-boot`。
  - 方案：移除默认 `allow-bean-definition-overriding=true`，使用方显式选择兼容行为。
  - 验收：新增同名 Bean 测试默认启动失败；显式开启时可启动并有启动日志。

- [x] **P1-07 修复网络偏好默认值**
  - 状态：2026-11-09 已完成；提交 `blen-kernel 37c7b7a`。
  - 实施结果：移除 Launcher 默认属性和内置系统资源的 `192.168` 偏好；网卡忽略默认值改为有效 Java 正则。NetUtils 首选和回退使用同一份规则，不再由首选路径绕过显式配置；没有匹配的可用地址时抛出包含配置键名的 IllegalStateException。
  - 兼容入口：保留 Spring `spring.cloud.inetutils.*`、NetUtils 的 `preferredNetworks/ignoredInterfaces` 系统属性、自定义启动 SPI 默认值、`getIpByConfig()` 的 `ZEKA_IP_TO_BIND` 和成功结果缓存。两套配置不自动互转；保留 useOnlySiteLocalInterfaces 模式的原有判定优先级。
  - 验证：`NetworkSelectionRegressionTest` 19/19；独立 JVM 在 OS 网卡边界提供人工候选，真实调用公开 NetUtils API，覆盖 10/172/192、多个网卡、前缀/正则/列表、忽略与显式关闭、无匹配/回环/停用失败；Spring 及启动 SPI 显式值优先。未将受控边界测试称为实际多网卡机器部署验收。
  - 接入变化：自动选址结果可能变化；原来依赖未匹配时主机名或回环兜底的调用会失败，应修正部署规则。配置需在首次调用前提供或重启进程，网络可达性和服务监听地址仍由部署方确认。
  - 结论：问题成立；“不可覆盖”需修正。
  - 模块：`blen-kernel/blen-kernel-common`。
  - 方案：默认不强制 `192.168`，允许配置 preferred/ignored interfaces；无法可靠判断时输出诊断。
  - 验收：10.x、172.x、192.168 和多网卡环境均选出正确地址或显式失败。

- [x] **P1-08 租户填充日志脱敏**
  - 状态：2026-11-04 已完成；提交 `cubo-starter 3563acc`。
  - 实施结果：去掉整个实体的 JSON 序列化，debug 仅记录填充操作和当前上下文租户 ID，不打印其他业务字段。
  - 验证：`TenantFillLoggingRegressionTest` 5/5；独立 JVM 开启真实 debug 日志确认人工 secret/token 标记不出现，并验证可信租户覆盖、无上下文、缺租户 ID、无租户字段和更新不填充的既有行为。
  - 结论：确定成立。
  - 模块：`cubo-starter/cubo-mybatis-spring-boot`。
  - 方案：不再序列化整个实体，只输出表名、主键或必要诊断字段。
  - 验收：debug 日志不含实体序列化或人工敏感字段，仅保留必要的当前租户诊断；填充行为不变。

### P1-02 注解处理器与 Maven 插件

- [ ] **P1-09 收敛 AutoConfiguration 生成范围**
  - 结论：扫描范围确定成立；“必然重复注册”证据不足。
  - 模块：`arco-meta/arco-processor`。
  - 方案：只登记框架自动配置类型，业务组件由组件扫描处理；保留显式 opt-in 机制。
  - 验收：compile-testing 覆盖普通 Component、AutoConfiguration、AutoIgnore、FeignClient；生成的 imports 与预期一致。

- [x] **P1-10 修复 SPI 生成器 `return`/`continue` 问题**
  - 状态：2026-11-09 已完成；提交 `arco-processor d694989`。
  - 实施结果：当前服务接口无新增条目时 continue，继续处理其他接口；保留服务文件的合并、排序、去重以及一个 provider 注册多个接口的能力。
  - 验证：`AutoServiceIncrementalRegressionTest` 4/4；使用真实 JDK 17 javac 连续编译、临时输出目录和 ServiceLoader 加载调用。两个方向的无变化/新增接口、重复编译、多接口 provider、手工与已有资源合并均通过，红测试直接复现新增项缺失。
  - 验证配置：为 arco-processor 增加显式 `production-readiness-regression` profile，只隔离定向测试编译；历史 ProcessorUtilsTest 引用不存在的包仍未修复，默认构建行为不变，P1-17 仍待处理。
  - 结论：确定成立。
  - 模块：`arco-meta/arco-processor`。
  - 方案：当前 provider 无新增条目时 continue，继续处理后续 provider。
  - 验收：多个 SPI 接口增量编译时均生成服务文件。

- [ ] **P1-11 修复 Maven 并行构建模块类型串扰**
  - 结论：问题成立；当前总仓入口为 `-T1`，多个子仓默认 `-T12`，不能概括所有入口。
  - 模块：`arco-meta/arco-maven-plugin`。
  - 方案：模块状态写入 `MavenProject` 属性或 mojo 实例状态，不写 JVM 全局 System property。
  - 验收：`-T1` 和 `-T12` 下混合模块构建结果一致。

- [ ] **P1-12 修复 assembly 时间戳插件缺省行为**
  - 结论：确定成立；“回退当前时间”会破坏可重复构建，不是首选。
  - 模块：`arco-meta/arco-maven-plugin`。
  - 方案：优先读取 `project.build.outputTimestamp` 或提交时间；无法确定时给出配置错误，不注入 null。
  - 验收：预登记、未登记、重复构建和并行构建均有稳定输出。

- [ ] **P1-13 让依赖治理规则真实生效**
  - 结论：确定成立。
  - 模块：
    - `arco-meta/arco-builder`
    - `arco-meta/arco-maven-plugin/arco-enforcer-plugin-rule`
  - 方案：实现有效检查或移除假规则；`dependencyConvergence` 明确 fail 或 fail-ignore 策略。
  - 验收：构造冲突依赖样例时构建按配置失败或记录豁免。

### P1-03 包名、SPI 与配置默认值

- [ ] **P1-14 消除业务包名对 `dev.dong4j.zeka` 的隐式依赖**
  - 结论：问题成立；“所有启动方式都找不到”需修正，存在显式 source/`--start.class` 路径。
  - 模块：
    - `cubo-starter/cubo-launcher-spring-boot`
    - `cubo-starter/cubo-rest-spring-boot`
  - 方案：默认从启动类所在包推导；统一返回包装按类型和注解判断，不依赖包名字符串。
  - 验收：非 `dev.dong4j.zeka` 包名的示例可启动、返回包装和异常处理均生效。

- [x] **P1-15 修复 SPI 内置资源旧包名**
  - 状态：2026-11-09 已完成；提交 `blen-kernel 98f1d43`。
  - 实施结果：内置 Compiler、ExtensionFactory 的资源文件名与实现类名改为实际 dev.dong4j.zeka 包；保留业务 SPI 资源目录、别名与 Spring 工厂入口。
  - 关联修复：真实编译验收发现 JdkCompiler 写死 Java 6、Javassist 反射定义类被 JDK 17 模块系统阻止；分别改为 source/target 17 和公开子加载器定义入口，未添加开放 java.lang 的 JVM 参数。Javassist 动态类在子加载器中定义，应通过公开 API 交互，不假设与父加载器中的类共享包级访问。
  - 验证：`BuiltinSpiResourcesRegressionTest` 9/9；发现内置工厂、命名及自适应编译器编译后实际调用、业务资源/默认别名、缺失名称报错和业务 Spring Bean 获取均通过。最终 clean 后编译输出只保留两份正确内置资源，旧包名资源没有残留。
  - 结论：确定成立；“整个 SPI 不可用”需限定为默认内置扩展链路问题。
  - 模块：`blen-kernel/blen-kernel-spi`。
  - 方案：修正资源文件名和内容中的接口/实现全限定名；增加加载测试。
  - 验收：内置 ExtensionFactory、Compiler 可按名称加载；无资源时不误报成功。

### P1-04 测试隔离与 CI

- [ ] **P1-16 先隔离有副作用的测试**
  - 结论：确定成立；原报告遗漏该 CI 前置风险。
  - 模块：
    - `arco-meta/arco-maven-plugin`
    - `blen-kernel/blen-kernel-generator`
  - 方案：真实 `.m2` 删除测试改用 `@TempDir`；生成器输出路径和数据库依赖可注入；禁止测试访问用户个人目录。
  - 验收：无作者目录的干净环境测试通过；测试前后外部目录无变更。

- [ ] **P1-17 恢复测试编译并建立最小 CI**
  - 结论：仓库内未见 CI 配置；是否存在外部流水线证据不足。`arco-supreme` 默认 skip test，`blen-kernel` 已覆盖为 false。
  - 模块：六个核心仓库。
  - 方案：
    - 修复 `ProcessorUtilsTest` 等测试编译问题；
    - 从最小模块开始启用 testCompile/test；
    - 建立可追踪的 CI 配置，平台可与现有企业流水线二选一；
    - CI 不访问个人 `.m2`、内网服务或作者账号。
  - 验收：每个 PR/提交能执行最小构建与测试；CI 日志可链接；失败可复现。

- [ ] **P1-18 补自动配置条件测试**
  - 结论：建议成立。
  - 模块：`blen-kernel-autoconfigure`、各 cubo starter。
  - 方案：用 `ApplicationContextRunner` 覆盖默认、显式开启、显式关闭、缺少类路径、自定义 Bean。
  - 验收：安全相关自动配置 100% 覆盖默认与显式开关；其余组件按风险补齐。

- [ ] **P1-19 补插件和处理器测试**
  - 结论：建议成立。
  - 模块：`arco-meta/arco-maven-plugin`、`arco-meta/arco-processor`。
  - 方案：Maven 插件用 maven-invoker；注解处理器用 compile-testing；至少覆盖增量编译和并行构建。
  - 验收：样例工程从 clean/incremental/parallel 三种路径构建结果一致。

- [ ] **P1-20 示例工程进入冒烟验证**
  - 结论：建议成立。
  - 模块：`cubo-starter-examples`。
  - 方案：先选一个最小 Servlet + MyBatis 示例，验证启动、接口、关闭；Messaging 待 P0 修复后加入。
  - 验收：CI 或本地脚本可重复启动、调用健康检查和业务接口并优雅退出。

- [ ] **P1-21 升级 JaCoCo**
  - 结论：0.8.3 不支持 JDK 17 成立；原文“必须 0.8.12 以上”需修正，0.8.8 已正式支持 Java 17。
  - 模块：`arco-meta/arco-builder`。
  - 方案：升级到当前维护版本，并在 CI 中生成核心模块报告。
  - 验收：JDK 17 下 agent 和 report 正常生成；核心安全模块报告可查看。

### P1-05 版本、依赖与发布

- [ ] **P1-22 建立不可变版本与发布流程**
  - 结论：当前本地仓库无 tag，主版本为 3.0.0-SNAPSHOT；“必须发布 Maven Central 才能生产”需要修正，企业私服同样可以满足可追溯要求。
  - 模块：六个核心仓库。
  - 方案：打第一个稳定版本、tag、变更记录；制品发布到 Central 或可信私服；禁止发布可变版本。
  - 验收：使用方可通过一个 BOM/parent 引起完整版本矩阵；任一制品可追溯到 commit 和构建号；可回退上一版本。

- [ ] **P1-23 校准 Spring Boot / Spring Cloud / Alibaba 版本矩阵**
  - 结论：版本风险确定成立；“导入即失败”待验证。
  - 模块：`arco-meta/arco-builder`。
  - 方案：选择经过验证的配套矩阵，或拆分 Cloud/Alibaba BOM；补充依赖树检查。
  - 验收：最小 Web、DataSource、Nacos、RocketMQ 示例在同一版本矩阵下启动成功。

- [ ] **P1-24 清理未使用版本属性**
  - 结论：在六个核心仓库内未发现 8 个属性引用；外部业务父 POM 可能继承，不能直接删除。
  - 模块：`arco-meta/arco-builder`。
  - 方案：保留有公共契约意义的属性，其余移除或标注 deprecated。
  - 验收：依赖树无意外变化；外部示例继承检查通过。

- [ ] **P1-25 建立依赖漏洞扫描**
  - 结论：建议成立；本次未生成完整 CVE 清单。
  - 模块：六个核心仓库。
  - 方案：接入 OWASP dependency-check、Dependabot 或企业扫描；明确误报豁免流程。
  - 验收：CI 生成报告；新增高危漏洞阻断或按策略豁免。

- [ ] **P1-26 建立发布前许可证清点**
  - 结论：38 个 processor 文件带 LGPL-3.0 头而仓库声明 MIT，冲突确定存在。
  - 模块：`arco-meta/arco-processor`、`arco-meta/arco-maven-plugin`、`blen-kernel`。
  - 方案：逐文件确认来源、授权和修改；输出来源、许可证、NOTICE 和分发边界。
  - 验收：对外发布物包含完整 LICENSE/NOTICE；法务可依据清单判断可分发性。

### P1-06 运行与部署验证

- [ ] **P1-27 验证并修复部署链路优雅停机**
  - 结论：Spring Boot 3.5.4 Web 服务默认 graceful；“默认未开启”需修正；发布插件 5 秒后 `kill -9` 是复核补充风险。
  - 模块：`arco-meta/arco-maven-plugin/arco-publish-maven-plugin`。
  - 方案：发布脚本等待健康拒绝流量和 in-flight 完成；禁止常规路径 `kill -9`；超时策略可配置并记录。
  - 验收：SIGTERM 后 readiness 拒绝流量，在途请求完成；MQ 消费按停止顺序退出；无请求丢失。

- [ ] **P1-28 Log4j2 影子类迁移**
  - 结论：确定成立。
  - 模块：`cubo-starter/cubo-logsystem-spring-boot/cubo-logsystem-spring-boot-core/cubo-logsystem-log4j2`。
  - 方案：记录三个同名类解决的问题，改用官方插件或受支持扩展点；删除不再需要的覆盖类。
  - 验收：升级依赖版本后异步日志、Pattern 定制和关闭行为测试通过。

- [ ] **P1-29 record 日志未配置存储时不得报成功**
  - 结论：确定成立。
  - 模块：`cubo-starter/cubo-logsystem-spring-boot/cubo-logsystem-spring-boot-core/cubo-logsystem-record`。
  - 方案：缺省实现返回明确 unsupported/no-op 状态；必要场景启动警告或失败。
  - 验收：无存储实现时不提示保存成功；配置真实存储后保存结果可验证。

### P1-07 构建可移植性

- [ ] **P1-30 替换 Maven Wrapper 个人下载源**
  - 结论：确定成立。
  - 模块：根目录与六个子仓 `.mvn/wrapper/maven-wrapper.properties`。
  - 方案：使用 Apache 官方或可配置镜像，增加校验和。
  - 验收：清空 Maven 缓存后可下载、校验并构建。

- [ ] **P1-31 替换失效 Node/npm 源**
  - 结论：访问 `npm.taobao.org` 失败；Node 二进制源与 npm 包源需要分别处理。
  - 模块：`arco-meta/arco-maven-plugin/arco-publish-maven-plugin`。
  - 方案：Node dist 使用 npmmirror 或官方可配置源；npm registry 独立配置。
  - 验收：干净环境完成前端构建，所有下载 URL 可配置。

- [ ] **P1-32 静态检查扫描全部业务源码**
  - 结论：确定成立。
  - 模块：`arco-meta/arco-builder`。
  - 方案：Checkstyle/PMD include 不绑定 `dev/dong4j` 包名；生成代码和第三方源码显式排除。
  - 验收：非 Zeka 包名示例触发规则；生成代码不产生噪声。

## P2：可运维、文档与可维护性

### P2-01 可观测性

- [ ] **P2-01 引入标准 tracing 上下文**
  - 结论：tracer 空模块确定成立；完整跨服务追踪未实现基本成立。
  - 模块：`blen-kernel/blen-kernel-tracer`、`blen-kernel-common`、`cubo-starter`。
  - 方案：评估 Micrometer Tracing / OpenTelemetry；返回体和异常从当前 span 取 traceId；文档明确不自行实现完整 tracing。
  - 验收：HTTP 入口、HTTP 客户端、MQ、线程池传递测试通过；无 tracing 实现时 traceId 行为可预期。

- [ ] **P2-02 提供结构化日志配置**
  - 结论：建议成立，不强制所有本地开发使用 JSON。
  - 模块：`cubo-starter/cubo-logsystem-spring-boot`。
  - 方案：提供可选 JSON/JsonTemplateLayout 配置，包含 traceId、服务名、实例和级别。
  - 验收：本地 pattern 与生产 JSON 均可启动；日志样例可被 Loki/ELK 解析。

- [ ] **P2-03 清理运行期 stdout/stderr**
  - 结论：建议需限范围。
  - 模块：`blen-kernel`、`cubo-starter`。
  - 方案：服务运行期统一 SLF4J；CLI、构建器和启动提示保留标准输出。
  - 验收：示例服务运行日志无散落 `System.out`/`System.err`；启动和错误日志可配置级别。

- [ ] **P2-04 验证 liveness/readiness 与容器停机**
  - 结论：Spring Boot 已有探针组；需验证部署配置和流量摘除。
  - 模块：`cubo-starter/cubo-endpoint-spring-boot`、部署脚本。
  - 方案：文档给出 K8s 探针配置；发布流程先摘流再停机。
  - 验收：滚动发布和异常实例场景下流量不进入未就绪实例。

- [ ] **P2-05 明确 `/warmup` 是否保留**
  - 结论：当前接口只回显 DTO，未形成真实预热机制。
  - 模块：`cubo-starter/cubo-endpoint-spring-boot`。
  - 方案：要么实现与就绪联动的预热，要么移除默认端点。
  - 验收：文档描述与实际行为一致；保留时预热前 readiness 不接流量。

### P2-02 配置与文档

- [ ] **P2-06 提升配置元数据覆盖率**
  - 结论：处理器和部分 metadata 已存在；“完全没有配置元数据”需要修正。
  - 模块：各 starter autoconfigure 模块。
  - 方案：建立 metadata 覆盖检查；补默认值、描述、废弃信息和安全影响。
  - 验收：所有公开 `zeka-stack.*` 属性在 IDE 提示和配置清单中出现；文档与源码默认值一致。

- [ ] **P2-07 建立组件能力与成熟度矩阵**
  - 结论：顶层文档存在超出实现承诺的问题；“约一半未完成”证据不足。
  - 模块：六个核心仓库文档。
  - 方案：每个模块标记 implemented / partial / planned / incubating / deprecated，并列出依赖、测试和安全边界。
  - 验收：顶层 README、DESIGN、模块 README、Skill 和站点对同一能力状态一致。

- [ ] **P2-08 修正 core 不依赖 Spring Boot 的设计表述**
  - 结论：当前实现不符合该设计。
  - 模块：`cubo-starter/DESIGN.md` 与各 core 模块。
  - 方案：短期改文档；如要解耦，另立架构任务。
  - 验收：文档描述与依赖树一致；不再宣称未实现的独立使用能力。

- [ ] **P2-09 统一文档中的规划与已实现能力**
  - 结论：事务消息、可靠投递、多数据源、日志持久化等表述需区分现状。
  - 模块：顶层 README、模块 README、SKILL.md、站点。
  - 方案：未实现项标“规划中”或删除；已实现项指向示例和测试。
  - 验收：文档审查清单通过；Skill 不生成未实现 API。

### P2-03 工程可维护性

- [ ] **P2-10 缓解静态全局上下文**
  - 结论：`SpringContext`、`ConfigKit` 共享可变引用成立；`SecurityContextHolder` 默认 ThreadLocal，不能混为一谈；AOT 阻断待验证。
  - 模块：`blen-kernel-common`、`blen-kernel-auth`。
  - 方案：新 API 依赖注入；静态门面只读并标记兼容；父子容器测试先落地。
  - 验收：同一 JVM 多上下文测试互不覆盖；AOT 分析报告无新增阻断。

- [ ] **P2-11 梳理 common 依赖面**
  - 结论：依赖过重成立；拆分方案是架构决策。
  - 模块：`blen-kernel/blen-kernel-common`。
  - 方案：先输出依赖树和使用矩阵，再拆 thin core 与可选工具包。
  - 验收：核心返回体/异常/上下文不强制携带多套 JSON、HTTP、反射工具。

- [ ] **P2-12 合并或隔离同名工具类**
  - 结论：util/utils 口径下找到 6 组，不是原文 7 组；同名不等于重复。
  - 模块：`blen-kernel`。
  - 方案：逐组比较职责和兼容性，保留公共实现或明确模块私有。
  - 验收：公共 API 文档和依赖边界清晰；无隐性行为差异。

- [ ] **P2-13 去个人化默认路径与地址**
  - 结论：问题存在，但部分值已有覆盖机制，不能统称不可配置。
  - 模块：`arco-meta/arco-maven-plugin`、`blen-kernel-common`。
  - 方案：私有地址、部署目录、旧 JDK、wiki/APM 默认值改为外部配置或文档示例。
  - 验收：干净环境无内网 DNS、私有镜像和作者目录也能完成核心构建。

- [ ] **P2-14 验证自定义基础镜像构建**
  - 结论：基础镜像依赖自定义名成立；仓库提供基于 Eclipse Temurin 的构建文件，“无来源”需修正。
  - 模块：`arco-meta/arco-maven-plugin/arco-container-maven-plugin`。
  - 方案：提供从官方基础镜像构建的入口和校验，或直接使用官方镜像。
  - 验收：干净机器可重建基础镜像并运行示例。

- [ ] **P2-15 移除提交内 macOS arm64 二进制**
  - 结论：`create`、`creates` 为 Mach-O arm64。
  - 模块：`cubo-starter`。
  - 方案：提供源码构建、多平台发布或删除；如保留二进制必须带来源和 checksum。
  - 验收：非 arm64 macOS/Linux 环境可获得可用 CLI；构建可追溯。

- [ ] **P2-16 SSH 发布凭据与 sudo 审计**
  - 结论：代码使用密码与 sudo 成立；“必然进入 shell 历史或 CI 日志”取决于调用方式。
  - 模块：`arco-meta/arco-maven-plugin/arco-publish-maven-plugin`。
  - 方案：支持密钥/agent、最小 sudo 白名单、命令审计和日志脱敏；长期可交给外部 CI/CD。
  - 验收：发布过程不打印凭据；远端授权最小化；审计记录完整。

## P3：架构与产品取舍

这些条目不应在缺少使用方盘点和迁移策略时直接实施。

- [ ] **P3-01 决定 messaging 统一封装是否继续维护**
  - 结论：架构取舍；原生注解是可选替代方案，不是唯一修复。
  - 模块：`cubo-starter/cubo-messaging-spring-boot`。
  - 方案：比较统一 API、配置收敛、重试/死信、事务消息和原生特性；保留则补齐 P0，不保留则提供迁移窗口。
  - 验收：输出 ADR、使用方清单、兼容策略和迁移示例。

- [ ] **P3-02 决定 tracer、notify、extend、openapi-dubbo 的归属**
  - 结论：tracer/openapi-dubbo 空壳确定；notify 不是只有接口；extend 有实现但未参与构建。
  - 模块：`blen-kernel`、`cubo-starter`。
  - 方案：按保留、修复、incubator、deprecated 四类处理；兼容 POM 不再声明未实现能力。
  - 验收：发布物和文档不再暗示未具备能力；已有使用方有迁移说明。

- [ ] **P3-03 决定 SPI 模块长期方向**
  - 结论：默认资源缺陷确定；是否删除取决于使用方。
  - 模块：`blen-kernel/blen-kernel-spi`。
  - 方案：保留则修复资源和测试；不保留则提供 Spring/Java SPI 迁移。
  - 验收：ADR 记录决策；默认示例和迁移测试通过。

- [ ] **P3-04 决定 reactive 支持范围**
  - 结论：现有错误处理实现存在；统一成功包装能力不足，“直接删除”需修正。
  - 模块：`cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-core/cubo-rest-reactive`。
  - 方案：补齐统一响应/异常/文档/测试，或标记 partial 并建议 Servlet。
  - 验收：能力矩阵和 WebFlux 冒烟测试一致。

- [ ] **P3-05 决定 common 拆分节奏**
  - 结论：依赖面问题成立；拆分影响公共 API。
  - 模块：`blen-kernel`。
  - 方案：按 thin core、auth、web、tool、test 分阶段拆分，保留兼容窗口。
  - 验收：业务示例依赖面减少且升级指南可执行。

- [ ] **P3-06 决定自研 boot loader 去留**
  - 结论：自维护 loader 成本成立；具体分叉版本和兼容缺口需再比对。
  - 模块：`arco-meta/arco-maven-plugin/arco-boot-loader`。
  - 方案：验证 patch/plugin/thin 打包需求；可行则回归官方 loader，不可行则建立升级跟踪分支。
  - 验收：打包形态、启动、补丁目录和插件目录测试通过。

- [ ] **P3-07 决定 SSH 发布插件是否保留主线**
  - 结论：架构取舍；可选工具可保留，但不应作为生产唯一部署路径。
  - 模块：`arco-meta/arco-maven-plugin/arco-publish-maven-plugin`。
  - 方案：支持外部 CI/CD 为主，插件保留为内部工具或移出主线。
  - 验收：发布路径有支持边界、安全审计和替代方案。

- [ ] **P3-08 决定 Go CLI 与 Maven archetype 关系**
  - 结论：macOS 二进制问题成立；“必须换 archetype”不成立。
  - 模块：`cubo-starter`、`supports`。
  - 方案：源码构建 CLI、多平台发布或 archetype 替代，三者可组合。
  - 验收：至少一条可复现生成路径在干净环境可用。

## 复核校准记录

以下结论用于防止把原报告的误判带入后续实施：

1. `prod,mysql` 下 Spring `@Profile("!prod")` 为 false；自定义 `ConfigKit` 判断不能与 Spring Profile 混用。
2. Spring Boot 3.5.4 的嵌入式 Web 服务已默认 graceful shutdown，不能重复实现一个“开启”配置；应验证信号、超时和部署脚本。
3. Maven Central 当前目录只查到 `dev.dong4j:arco-supreme:0.0.1`，但生产可用不强制 Central，可信私服同样可满足版本可追溯。
4. Makeself 脚本声明生成的自解压归档内容许可证独立，不能直接推导所有 `.run` 业务产物自动变成 GPL。
5. 配置元数据处理器和部分构建产物已存在，后续任务是补覆盖率和一致性，不是从零接入。
6. AutoFactoriesProcessor 双入口不必然导致 Spring 重复注册；需要用上下文测试验证具体边界。
7. 静态全局状态是否阻断 AOT/Native 需要实际 AOT 分析，不能仅凭 static 关键字下结论。
8. 测试断言统计口径为 `*Test.java` 文本扫描；它只能说明断言覆盖弱，不能等同于测试质量或行覆盖率结论。

## 首批实施的验证与接入说明

### 回归测试结果

2026-10-28 使用项目 `.tool-versions` 指定的 Temurin 17.0.17+10 和根目录 Maven Wrapper 完成首批定向验证，合计 **36 个测试，0 失败、0 错误、0 跳过**。测试通过不能替代静态检查结论；本轮核实 PMD 被配置跳过、Enforcer 有依赖收敛警告，不能记为全部质量门禁通过。

| 测试类 | 数量 | 主要验证点 |
| --- | ---: | --- |
| `SnowflakeBuilderRegressionTest` | 4 | 连续/并发唯一、重载共享序列、越界节点、时钟回拨 |
| `JwtClaimsRegressionTest` | 2 | 不可变 Claims 构造、用户模型和非认证占位值 |
| `JwtCurrentUserServiceRegressionTest` | 11 | 有效用户格式、签名/payload/算法、时间、issuer/audience、缺配置、日志脱敏 |
| `GlobalParameterFilterRegressionTest` | 4 | 自定义服务、四种参数入口、伪造身份拦截、与认证拦截器一致 |
| `ServletIdentityConfigurationRegressionTest` | 6 | 默认/true/false 开关、缺密钥启动失败、自定义服务优先、有效配置启动 |
| `SensitiveFieldEncryptionRegressionTest` | 4 | 主键回填、异常恢复、别名/批量/null、H2 密文写入与查询解密 |
| `KafkaContainerRegistrationRegressionTest` | 2 | 缺工厂错误、嵌入式 broker 消费、真实容器启停 |
| `KafkaFactoryWiringRegressionTest` | 3 | Boot 工厂、业务工厂、未使用 Kafka 时无须配置工厂 |

可在仓库根目录重现本次验证：

```bash
JAVA_HOME="$(asdf where java)" ./mvnw \
  -Pproduction-readiness-regression \
  -pl cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-autoconfigure,cubo-starter/cubo-mybatis-spring-boot/cubo-mybatis-spring-boot-core,cubo-starter/cubo-messaging-spring-boot/cubo-messaging-spring-boot-autoconfigure \
  -am test \
  -Dmaven.test.skip=false \
  -Dtest='*RegressionTest' \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -DskipTests=false \
  -Dmaven.test.failure.ignore=false \
  -Djacoco.skip=true
```

验证限制及测试配置：

- 这是一轮定向回归，不是全仓全量测试或生产环境验收。测试报告在各目标模块的 `target/surefire-reports/TEST-*RegressionTest.xml`，本机本次运行日志为 `/tmp/zeka-remediation-final-tests.log`。
- REST 历史示例测试引用不存在的 `UserType.SA`；MyBatis 历史示例测试存在 MapStruct 枚举映射和旧 `io.swagger.annotations.ApiModel` 缺口。本轮未修复这些无关测试。
- `cubo-starter` 新增显式 `production-readiness-regression` profile，仅编译 `*RegressionTest.java` 以隔离上述历史编译问题；不改变默认构建编译全部测试的行为。该 profile 与命令中的 `-Dtest` 配合使用。
- 显式使用 `maven.test.failure.ignore=false`，防止继承的忽略测试失败设置掩盖失败；当前父配置使用 JaCoCo 0.8.3，与 JDK 17 的覆盖率插桩不兼容，本轮关闭覆盖率代理，未生成覆盖率结论。
- Scala 依赖仅为嵌入式 Kafka 测试补充，H2 仅用于 JDBC 回归，均为 test scope。本轮没有连接外部数据库或外部 MQ。

### 使用方接入变化

- **业务自定义身份服务**：继续提供 `CurrentUserService` Bean，网关或业务鉴权策略由使用方控制；不要求再配置内置 JWT 密钥。
- **内置 JWT 验证**：配置 `zeka-stack.rest.jwt.enabled=true` 和 `zeka-stack.rest.jwt.signing-key`。密钥为 UTF-8 HMAC 密钥，至少 32 字节，无默认值；`issuer`、`audience` 按业务信任边界配置，配置后强制匹配；用户令牌必须有 `exp`。本轮验证器在创建 Bean 时读取配置，密钥变更需要重建服务/重启应用。
- **全局参数注入**：只有 `zeka-stack.rest.enable-global-parameter-filter=true` 才注册过滤器；原来依赖未配置时隐式开启的应用需要显式开启。
- **手动构造 Kafka 注册组件**：`KafkaContainerFactoryProxy` 和 `MessagingRegistrationHandler` 的构造器新增原生工厂 Supplier 参数；使用自动配置的应用无需手动调整，直接构造这些类的代码需传入工厂提供者。
- **雪花 ID**：多实例部署应显式传入节点组合，或用 JVM `-Dzeka-stack.snowflake.worker-id=...`、`-Dzeka-stack.snowflake.data-center-id=...` 配置默认节点；第三批已将默认节点配置改为必填，唯一分配与冲突发现仍需后续验收。

## 第二批实施的验证与接入说明

### 回归结果

2026-10-28 使用同一项目 JDK 和根目录 Maven Wrapper 对首批及本批进行联合定向回归，得到 **48 个测试，0 失败、0 错误、0 跳过，BUILD SUCCESS**。其中首批 36 个测试再次通过，本批新增 12 个测试：

| 测试类 | 数量 | 主要验证点 |
| --- | ---: | --- |
| `MessagingHandlerFailureRegressionTest` | 3 | 原始业务异常传播，诊断回调失败不覆盖业务异常 |
| `KafkaFailureRecoveryRegressionTest` | 2 | 原生重试次数、死信消息、后续消费及 offset 提交 |
| `MessagingContextIsolationRegressionTest` | 2 | 两种 MQ 类型的共享基类并发上下文及失败回调归属 |
| `RocketMQFactoryWiringRegressionTest` | 2 | 仅注册 RocketMQ 时要求 NameServer，缺失和空白错误明确 |
| `RocketMQContainerRegistryRegressionTest` | 2 | Spring 关闭销毁容器，启动失败清理资源并移除注册 |
| `RocketMQContainerLifecycleRegressionTest` | 1 | 配置地址、原生注册与真实消费、Spring 关闭后 consumer 状态 |

真实 RocketMQ 测试使用环境变量显式开启。复现时需先准备可用 NameServer/broker，确保 NameServer 返回的 broker 地址也能从运行 Maven 的主机访问，然后执行：

```bash
JAVA_HOME="$(asdf where java)" \
ZEKA_TEST_ROCKETMQ_NAME_SERVER=127.0.0.1:31976 \
./mvnw \
  -Pproduction-readiness-regression \
  -pl blen-kernel/blen-kernel-auth,cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-autoconfigure,cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-core/cubo-rest-servlet,cubo-starter/cubo-mybatis-spring-boot/cubo-mybatis-spring-boot-core,cubo-starter/cubo-messaging-spring-boot/cubo-messaging-spring-boot-autoconfigure \
  -am test \
  -Dtest='*RegressionTest' \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -Dmaven.test.skip=false \
  -DskipTests=false \
  -Dmaven.test.failure.ignore=false \
  -Djacoco.skip=true
```

验证证据及限制：

- 本机本次日志：`/tmp/zeka-production-readiness-regression-20261028.log`；各模块保留对应 `target/surefire-reports/TEST-*RegressionTest.xml`。
- 不设置 `ZEKA_TEST_ROCKETMQ_NAME_SERVER` 时，真实 RocketMQ 测试会被跳过，不能据此报告“0 跳过”或已完成真实消费验证。
- 本轮只连接测试专用 RocketMQ 容器，未连接生产 MQ 或外部数据库；Kafka 使用嵌入式 broker，数据库读写使用 H2。任务结束后清理测试专用容器。
- Maven `test` 生命周期构建成功；PMD 日志明确显示跳过；Enforcer 对 `j2objc-annotations` 的 `3.0.0`/`1.3` 依赖收敛问题给出警告，不能称全部静态质量门禁通过。JaCoCo 仍因既有版本与 JDK 17 的兼容性问题关闭。
- 上次未限定 `-Dtest` 的命令触发了历史全量测试，出现 `BeanUtilsTest`、`AssertionsTest` 等失败/错误，日志最后停在 `HashedWheelTimerTest` 且没有构建完成结果。本轮没有修复这些历史测试，也没有把全量测试视为通过。
- 截至第二批，P0-13 仅对异常传播和 Kafka 恢复链路形成运行证据，当时保持“部分完成”；第三批补齐的验收见下一节。

### 使用方接入变化

- **RocketMQ 配置**：继续使用原生 `rocketmq.name-server`；未注册 RocketMQ 监听器的应用无需为本组件额外填写此项。当前统一监听器仍要求显式 `type=ROCKETMQ`，不宣称默认 `AUTO` 路径已验收。
- **消息转换器**：优先使用上下文中的 `RocketMQMessageConverter`，缺失时使用原生默认转换器；本轮没有新增一套统一序列化配置。
- **手动构造注册组件**：`RocketMQContainerFactoryProxy` 新增 `ApplicationContext` 参数；`MessagingRegistrationHandler` 在上一批 Supplier 参数基础上也新增 `ApplicationContext`。通过自动配置接入的应用由 Spring 注入。
- **消费异常契约**：`UnifiedMessageResolver.onError` 只用于诊断。正常返回也不能吞掉业务失败；重试/死信行为由原生容器、broker 及业务配置决定，幂等由消费业务实现。
- **RocketMQ 依赖版本**：本批按现有 `rocketmq-spring-boot 2.2.3` 上游版本对齐 client/ACL `5.0.0`，解决已复现的协议类兼容问题；不等同于完成依赖升级和安全审计。

## 第三批实施的验证与接入说明

### 回归结果

2026-10-29 使用 `.tool-versions` 指定的 Temurin 17.0.17+10、根目录 Maven Wrapper 和
`production-readiness-regression` profile 完成联合定向回归：
**57 个测试，0 失败、0 错误、0 跳过，BUILD SUCCESS**。
17 份 Surefire XML 与本次日志中的测试数逐一核对一致；前两批 48 项再次通过，本批新增 9 项。

| 测试类 | 新增数量 | 验证范围 |
| --- | ---: | --- |
| `MessagingMetadataRegressionTest` | 4 | Kafka/RocketMQ 发送与接收元数据往返、字符串 payload、并发失败日志关联及脱敏、缺字段不串值 |
| `RocketMQFailureRecoveryRegressionTest` | 1 | 真实 broker 的第三次消费成功、两次重试后进入死信、后续消费、broker offset、重投/死信的 key 与 traceId |
| `SnowflakeNodeConfigurationRegressionTest` | 4 | 独立 JVM 的 9 组非法/缺失配置、显式 API、不同节点并发进程、相同配置正常重启 |

先运行新增测试确认旧实现的缺口，再修改生产代码。修复前元数据 4 项未通过；
雪花 ID 缺配置用例发现旧实现仍生成 ID。修复后的首轮定向回归 12/12 通过，随后联合回归 57/57 通过。

复现沿用上一节的完整 Maven 命令，同时提供可达的 `ZEKA_TEST_ROCKETMQ_NAME_SERVER`：

- 本次使用任务专用 `apache/rocketmq:4.9.7` 容器，NameServer 为 `127.0.0.1:31976`，broker 为 `127.0.0.1:31979`。
- 验证结束后已清理本次专用容器；再次运行前需重新准备测试 broker。
- 恢复测试在启动前对测试 consumer 设置 `maxReconsumeTimes=2`、单消费线程，容器设置 `delayLevelWhenNextConsume=1`；这不是组件的生产配置变更。
- 未设置环境变量时，RocketMQ 的生命周期和失败恢复两个真实 broker 测试都会跳过，不能据此声明真实 MQ 验收通过。
- 本次完整日志：`/tmp/zeka-batch3-regression-20261029.log`；新增用例先行验证日志：`/tmp/zeka-batch3-targeted-20261029.log`。
- `git diff --check` 通过。PMD 仍被跳过，Enforcer 仍报告 `j2objc-annotations` 3.0.0/1.3 收敛警告，JaCoCo 仍关闭；这是整改定向回归，不是全仓库测试或全部质量门禁验收。

### 接入变化与验收边界

- **雪花 ID 默认 API**：首次调用前必须设置两个 JVM 系统属性，值均为 `0..31`；不再使用 IP/主机名回退。仅写入 `application.yml` 不生效。默认节点在首次初始化后固定；显式参数 API 保持可用。详见 `blen-kernel/blen-kernel-common/README.md`。
- **P0-10 保留部分完成**：本次只证明已分配不同节点时的跨进程生成及正常重启。跨实例节点分配/冲突发现仍由部署方提供；没有跨进程持久化上次时间戳，重启叠加时钟回拨仍待解决和验收。
- **消息元数据**：Kafka header 接收为原生字节数组，重复名称以最后值为准；RocketMQ header 保留属性字符串。RocketMQ 适配器原生入口改为 `MessageExt`，业务 payload 保持 UTF-8 字符串。详见 `cubo-starter/cubo-messaging-spring-boot/README.md`。
- **traceId 契约**：读取消息的 `traceId` 或 `X-Trace-Id`，缺失时记录 `null`；本批没有自动生成 traceId、MDC 注入或跨线程传播，P2-01 未关闭。
- **日志脱敏范围**：测试捕获组件真实错误回调的日志，验证 payload 和包含敏感内容的异常正文均未输出；原始异常继续交给原生容器，其异常堆栈日志及业务日志仍由使用方管理。

## 第四批实施的验证与接入说明

### 回归结果

2026-11-02 按用户确认实施 P0-15、P1-02、P1-03。使用 `.tool-versions` 指定的 Temurin 17.0.17+10、根目录 Maven Wrapper 和 `production-readiness-regression` profile 完成联合定向回归：**62 个测试，0 失败、0 错误、0 跳过，BUILD SUCCESS**。11 份本次 Surefire XML 的计数及生成时间与日志核对一致，其中既有 31 项回归再次通过，本批新增 31 项：

| 测试类 | 新增数量 | 验证范围 |
| --- | ---: | --- |
| `RequestBodyCacheRegressionTest` | 11 | 默认上限及恰好上限、未知/低报长度的实际读取边界、上传/表单透传、关闭/排除缓存、完整参数/XSS 链及认证/匿名身份保护 |
| `ServletCacheConfigurationRegressionTest` | 9 | 默认 1 MiB 及自定义容量实际传入过滤器、过滤器顺序、显式关闭、排除路径、非法容量和自定义过滤器优先 |
| `ServletExceptionDispatchRegressionTest` | 3 | 方法不支持、类型转换、数据库锁异常的真实 MVC 分派、code/message 和日志 |
| `ServletErrorAttributesRegressionTest` | 6 | Jakarta 属性、缺失回退、生产详情不外泄、过滤器异常处理及可选 handler 缺失 |
| `ServletErrorDispatchRegressionTest` | 2 | 真实 Undertow 默认/自定义错误路径，共 12 次 JSON/HTML 的 404/405/500 HTTP 请求 |

先运行回归测试复现：缓存超限仍返回 200，关闭/排除后仍读取正文，XSS 解包后可信身份 42 变成客户端 999；MVC 异常分派报 `No suitable resolver`；Jakarta 错误状态为空；真实容器的 404/405 因错误处理器空指针变成 500。修复后缓存相关 30/30、错误处理相关 11/11 通过，最后进行联合回归。

```bash
JAVA_HOME="$(asdf where java)" \
./mvnw -Pproduction-readiness-regression \
  -pl blen-kernel/blen-kernel-auth,cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-autoconfigure \
  -am test '-Dtest=*RegressionTest' \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -Dmaven.test.skip=false -DskipTests=false \
  -Dmaven.test.failure.ignore=false -Djacoco.skip=true
```

- 最终日志：`/tmp/zeka-batch4-regression-20261102.log`；阶段验证日志：`/tmp/zeka-batch4-cache-configuration.log`、`/tmp/zeka-batch4-dispatch-green.log`、`/tmp/zeka-batch4-error-green.log`。
- 本轮覆盖 common、auth 及 REST 的整改回归；没有重新运行 Messaging/MyBatis 或历史全量测试，不把前批结果算作本次执行。
- 真实 HTTP 测试绑定 `127.0.0.1` 随机端口，结束时关闭 Spring 上下文和 Undertow；无需数据库、MQ 或外部服务。
- Checkstyle 和 `git diff --check` 通过；PMD 跳过、JaCoCo 关闭。构建日志仍有既有工具的 `aktStatus is NULL: maximum Iterations exceeded, abort 0` 错误行；本轮未修复该构建工具问题，不能把 BUILD SUCCESS 表述为全部质量门禁通过。

### 接入变化与验收边界

- **缓存上限**：`zeka-stack.web.max-cached-body-size` 默认 `1MB`，即 1 MiB（1,048,576 字节）。缓存范围内的超限请求直接返回 HTTP 413；原先依赖无限缓存的大 JSON 请求需要调整容量或配置 `zeka-stack.web.ignore-cache-request-url`。该容量限制只针对请求体缓存，不是全站请求大小限制，也不限制响应缓存。
- **透传及 XSS**：multipart、URL 编码表单、显式关闭或排除路径不预读正文；关闭/排除缓存后不再清洗 JSON 正文，请求头和参数清洗仍有效。业务方对透传正文的限制、解析和校验由业务及容器配置负责。
- **直接扩展包装器**：原构造器现在也使用 1 MiB 默认上限；`CacheRequestEnhanceWrapper` 的 protected `bodyString` 字段删除，使用 `getBodyString()` 按需获取；`XssHttpServletRequestWrapper` 改为普通 `HttpServletRequestWrapper` 装饰器。常规自动配置接入无需手动改构造代码。
- **错误分发**：标准容器错误保留原始 HTTP 状态，支持 `server.error.path`；生产环境继续使用通用错误响应，开发消息是否输出仍受 `server.error.include-message` 控制。过滤器主动转发的框架异常继续由原有 MVC advice 处理。
- **保留决策**：P0-03 继续暂缓，P0-08 仍由业务方控制鉴权且不整改，P0-10 仍部分完成。

## 第五批实施的验证与接入说明

### 回归结果

2026-11-04 按用户确认实施 P0-07 第一阶段、P1-01、P1-04。使用 `.tool-versions` 指定的 Temurin 17.0.17+10、根目录 Maven Wrapper 和 `production-readiness-regression` profile 完成联合定向回归：**149 个测试，0 失败、0 错误、0 跳过，BUILD SUCCESS**。19 份本次 Surefire XML 的数量、结果及生成时间与日志核对一致。

本批新增 83 项；此前 common/auth/REST 的 62 项及 MyBatis 字段加密 4 项再次通过。新增测试如下：

| 测试类 | 新增数量 | 验证范围 |
| --- | ---: | --- |
| `EnvironmentClassificationRegressionTest` | 17 | 组合 profiles、production 别名、未知/默认环境、部署环境冲突、ConfigKit 生产判定及原始 profiles/JVM 属性不被改写 |
| `ServletDiagnosticExposureRegressionTest` | 20 | 真实 MVC 响应的默认关闭、非开发环境禁止开启、开发显式开启、业务码/traceId、请求标记不泄露和内部消息默认隐藏 |
| `ServletDiagnosticConfigurationRegressionTest` | 18 | Servlet 自动配置从所属上下文读取策略，默认及未知环境安全、开发详情去除请求数据、冲突环境启动失败 |
| `ReactiveDiagnosticExposureRegressionTest` | 13 | 内存 HTTP 链路执行真实处理器并序列化响应，验证默认安全、非开发环境禁止开启、业务码前缀及开发详情去除请求头/参数/查询串 |
| `ReactiveDiagnosticConfigurationRegressionTest` | 4 | 与原生 WebFlux/Boot 错误自动配置组合，不依赖 Bean 覆盖，验证 ErrorAttributes 的所属上下文策略 |
| `ConfigFileWatcherWiringRegressionTest` | 4 | 缺少 runner、业务 runner、无定制器、真实 Launcher 默认 runner 的装配及启动顺序 |
| `DictionaryCacheWiringRegressionTest` | 7 | 默认/显式 memory、none、自定义缓存、组件关闭、预热关闭及真实服务预热数据流 |

先补测试复现关键缺口：环境回退 DEV、组合 profiles 误判、初始化器缺少 runner 或顺序不正确、默认缓存缺失、字典预热的 Jakarta 注入缺口、默认错误响应及开发详情回显请求数据、Reactive 编解码器重复注册。修复后监听器 4/4、字典 7/7、诊断相关阶段回归 74/74（含既有真实 Undertow 2 项）通过，再完成联合回归。

```bash
JAVA_HOME="$(asdf where java)" \
./mvnw -Pproduction-readiness-regression \
  -pl blen-kernel/blen-kernel-auth,cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-autoconfigure,cubo-starter/cubo-launcher-spring-boot/cubo-launcher-spring-boot-autoconfigure,cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-autoconfigure \
  -am test '-Dtest=*RegressionTest' \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -Dmaven.test.skip=false -DskipTests=false \
  -Dmaven.test.failure.ignore=false -Djacoco.skip=true
```

- 最终日志：`/tmp/zeka-batch5-regression-20261104.log`；阶段通过日志：`/tmp/zeka-batch5-watcher-green.log`、`/tmp/zeka-batch5-dict-green.log`、`/tmp/zeka-batch5-diagnostics-green.log`。
- 本轮没有重新运行 Messaging/RocketMQ 或历史全量测试；没有连接外部数据库或 MQ。字段加密继续用 H2 验证实际 JDBC 行为，字典只在 Mapper 数据库边界提供替身，不等同于真实字典数据库验收。
- Servlet 错误分发仍用真实 Undertow，测试结束后两个服务器均关闭；监听器使用临时目录，清理本用例创建的 watcher 并还原 JVM 路径属性。
- Checkstyle 和提交范围内 `git diff --check` 通过；PMD 在部分模块运行、部分模块跳过，JaCoCo 关闭；日志仍含既有工具的 `aktStatus is NULL: maximum Iterations exceeded, abort 0`，不把本次结果表述为全仓或全部质量门禁验收。

### 接入变化与验收边界

- **错误详情默认关闭**：只有显式 local/dev 加 `zeka-stack.web.error.include-details=true` 才提供开发诊断；`test`、`prev`、生产、默认及未知环境均不能开启。Servlet 开发错误消息仍受 `server.error.include-message` 控制。旧开发调用方需显式配置。
- **环境 API**：`ZekaEnv` 新增 `UNKNOWN`，未声明/未知值不再回退 DEV；读取环境时拒绝不同部署环境冲突。功能 profiles 保留，不修改 Spring 激活列表和 JVM 属性。调用方使用枚举穷举逻辑时需考虑 UNKNOWN。
- **诊断数据**：框架不再整包复制原始请求头、参数或查询串。公开业务错误消息、业务主动填入的响应字段仍由业务方控制，不能把此开关当成任意正文的自动脱敏；traceId 沿用原有能力，没有新增跨线程传播。
- **Reactive 边界**：保留 `S.G-` 错误码前缀与原有 HTTP 200 约定。共享 `ExceptionInfo` 仍含 Servlet API 方法签名，Reactive 开发诊断回归在 test scope 补齐 Servlet API；本轮没有拆分该模型，也没有宣称无 Servlet API 类路径的开发详情已验收。常规 MVC advice 仍沿用框架 ConfigKit 初始化生命周期；自动配置和 Reactive 处理器直接使用所属上下文。
- **字典预热**：默认预热现在真正执行启动查询；`preload-cache=false` 关闭，`cache-type=none` 跳过查询；业务自定义缓存优先。`enable-cache` 字段仍不参与缓存 Bean 选择，禁用缓存使用 `cache-type=none`。
- **截至第五批的保留决策**：当时 P0-07 的 CORS、Actuator、全表写入保护仍待完成，第六批已补齐，见下一节；P0-10 保持部分完成，P0-03 继续暂缓，P0-08 仍由业务方负责鉴权且不整改。

## 第六批实施的验证与接入说明

### 回归结果

2026-11-04 按用户确认实施 P0-07 第二阶段的全表写入保护、Actuator、CORS 三个子项，并保留全表写入保护的显式关闭开关。使用 `.tool-versions` 指定的 Temurin 17.0.17+10、根 Maven Wrapper 和 `production-readiness-regression` profile 完成联合定向回归：**214 个测试，0 失败、0 错误、0 跳过，BUILD SUCCESS**。22 份本次生成的 Surefire XML 与日志逐一核对计数、结果和生成时间；前批 149 项再次通过，本批新增 65 项。

| 测试类 | 新增数量 | 验证范围 |
| --- | ---: | --- |
| `WholeTableWriteProtectionRegressionTest` | 13 | 9 种环境下真实 H2 Mapper 的无条件 UPDATE/DELETE 被阻止且数据不变；属性默认值一致、显式关闭可维护整表、有条件写入正常、自定义拦截器优先 |
| `ActuatorExposureRegressionTest` | 24 | Servlet/Reactive 各 9 种环境的真实 HTTP 最小暴露及匿名 health 隐藏详情；显式覆盖路径/暴露列表/详情/Git 模式、info 的基础 Git 输出、原生上游认证上下文可读取健康详情 |
| `ServletCorsConfigurationRegressionTest` | 28 | 9 种环境默认关闭、5 种环境显式开启的白名单行为、凭据选择、OPTIONS 预检、未启用配置不校验、缺失/空白来源、任意来源加凭据拒绝启动、无 Origin 请求、自定义过滤器及泛型注册 Bean 优先 |

先通过测试复现：生产环境遗漏 WHERE 的更新直接执行；组合生产环境的匿名 health 响应包含人工内部详情；开发环境默认创建宽松 CORS 过滤器，生产显式开启却仍受 profile 限制；业务已有 `FilterRegistrationBean<CorsFilter>` 时框架又创建一套过滤器。修复后，写入保护与字段加密阶段回归 17/17、Actuator 24/24、CORS 与缓存/身份过滤器阶段回归 58/58 通过，再执行联合回归。

```bash
JAVA_HOME="$(asdf where java)" \
./mvnw -Pproduction-readiness-regression \
  -pl blen-kernel/blen-kernel-auth,cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-autoconfigure,cubo-starter/cubo-launcher-spring-boot/cubo-launcher-spring-boot-autoconfigure,cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-autoconfigure,cubo-starter/cubo-mybatis-spring-boot/cubo-mybatis-spring-boot-autoconfigure,cubo-starter/cubo-endpoint-spring-boot/cubo-endpoint-spring-boot-autoconfigure \
  -am test '-Dtest=*RegressionTest' \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -Dmaven.test.skip=false -DskipTests=false \
  -Dmaven.test.failure.ignore=false -Djacoco.skip=true
```

- 最终日志：`/tmp/zeka-batch6-regression-20261104.log`；阶段日志：`/tmp/zeka-batch6-write-protection-verified.log`、`/tmp/zeka-batch6-actuator-verified.log`、`/tmp/zeka-batch6-cors-verified.log`。
- 本轮不重跑 Messaging/RocketMQ 或历史全量测试，不连接外部数据库。H2 上下文结束时关闭；Actuator 使用本机随机端口的 Undertow，24 个 Servlet/Reactive 测试上下文均关闭；CORS 直接执行实际注册的 Servlet 过滤器，未把 Mock 请求处理称为真实浏览器验收。
- Checkstyle 与本批提交范围内的 `git diff --check` 通过；PMD 部分运行、部分跳过，JaCoCo 关闭，日志仍有既有工具的 `aktStatus is NULL: maximum Iterations exceeded, abort 0`，不能把 BUILD SUCCESS 当作全部质量门禁或全仓测试通过。本次日志未出现前批 `j2objc-annotations` 收敛告警，未据此宣称仓库依赖问题已解决。

### 接入变化与验收边界

- **全表写入保护**：`zeka-stack.mybatis.enable-sql-explain-interceptor` 默认 true，全环境生效。用户要求保留的 false 开关已验收；它仅停用框架默认 Bean，不删除业务提供的同类型拦截器。写入仍经过实际 MyBatis Plus 执行链，不为原生 JDBC、数据库脚本或 TRUNCATE 提供兜底；有 WHERE 不等于业务条件正确，也不保证限制影响行数。非法 SQL 分析及性能日志原有非生产条件不在本轮改动中。
- **Actuator**：Endpoint 启动 SPI 默认 `management.endpoints.web.exposure.include=health`、`management.endpoint.health.show-details=when-authorized`、`management.info.git.mode=simple`；不再默认强制启用 env。显式 `management.*` 覆盖生效，监控方需要额外端点时明确配置。Servlet 使用请求 Principal；Reactive Actuator 使用原生 ReactiveSecurityContext，普通 exchange Principal 不足以开启详情。组件不新增认证过滤器；仅有网关鉴权而应用没有相应认证上下文时，详情仍不可见。
- **Servlet CORS**：新增 `zeka-stack.web.cors.enabled=false`、`allowed-origins=[]`、`allow-credentials=false`。开启需配置精确来源列表，来源按 scheme/host/port 匹配；携带凭据时拒绝 `*`。无凭据公开接口可显式选择 `*`。保留原有任意请求头/方法及 18000 秒预检缓存，自定义 `CorsFilter` 和 `FilterRegistrationBean<CorsFilter>` 均优先。网关或 Spring Security 处理跨域时可保持关闭；不为 WebFlux 增加 Servlet Filter。原先依赖开发自动跨域的调用方需补配置。
- **文档与保留决策**：组件 README、SQL 拦截器说明和相关 starter Skill 已同步。P0-07 按列明验收标准完成；P0-09 的普通信息路由及接口文档暴露仍待处理，不能据此宣称所有内置路由已限制访问。P0-10 仍部分完成，P0-03 暂缓，P0-08 的业务鉴权责任不变。第五批记录的 Reactive 诊断 DTO 类路径边界仍保留。

## 第七批实施的验证与接入说明

### 回归结果

2026-11-04 按用户确认实施 P1-05、P1-08、P1-06，保留业务显式配置和自定义 Bean 入口。使用 `.tool-versions` 指定的 Temurin 17.0.17+10、根 Maven Wrapper 和 `production-readiness-regression` profile 完成联合定向回归：**236 个测试，0 失败、0 错误、0 跳过，BUILD SUCCESS**。26 份本次生成的 Surefire XML 与日志逐一核对计数、结果及生成时间；前批 214 项再次通过，本批新增 22 项。

| 测试类 | 新增数量 | 验证范围 |
| --- | ---: | --- |
| `DruidConfigurationRegressionTest` | 8 | 实际 Boot 3 imports 创建连接池；H2 JDBC 默认拒绝多语句且写入未发生、单语句可用；显式允许/拒绝、业务 WallConfig/WallFilter/DataSource、关闭默认 WallFilter、原 filters 简写 |
| `DruidMonitoringRegressionTest` | 3 | 真实 Undertow HTTP 的默认页面/辅助资源 404；业务账号的错误与正确登录、认证后页面与脚本可访问；显式 deny 生效 |
| `TenantFillLoggingRegressionTest` | 5 | 独立 JVM 的真实 debug 日志无实体敏感标记；插入覆盖及无上下文/缺租户/无字段/更新行为保留 |
| `BeanOverridePolicyRegressionTest` | 6 | 真实 Boot 启动的默认及显式 false 冲突失败、命令行/配置源 true 生效、正常启动及 MissingBean 扩展 |

红测试先复现了三处缺口：旧日志打印实体中的人工 secret/token；旧启动器默认静默覆盖同名 Bean；旧 Druid 接入未阻止测试中的两条 SQL。修复后分项通过，再执行联合回归。Druid 版本选型对照[官方 Boot 3 接入说明](https://github.com/alibaba/druid/blob/master/README.md)和[已发布的 1.2.27 坐标](https://central.sonatype.com/artifact/com.alibaba/druid-spring-boot-3-starter/1.2.27)，本批锁定已验证版本。

定向测试可在根目录复现：

```bash
JAVA_HOME="$(asdf where java)" \
./mvnw -Pproduction-readiness-regression \
  -pl blen-kernel/blen-kernel-auth,cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-autoconfigure,cubo-starter/cubo-launcher-spring-boot/cubo-launcher-spring-boot-autoconfigure,cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-autoconfigure,cubo-starter/cubo-mybatis-spring-boot/cubo-mybatis-spring-boot-autoconfigure,cubo-starter/cubo-endpoint-spring-boot/cubo-endpoint-spring-boot-autoconfigure \
  -am test '-Dtest=*RegressionTest' \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -Dmaven.test.skip=false -DskipTests=false \
  -Dmaven.test.failure.ignore=false -Djacoco.skip=true
```

独立核对当前 reactor 的 Druid 依赖树：

```bash
JAVA_HOME="$(asdf where java)" ./mvnw \
  -pl cubo-starter/cubo-mybatis-spring-boot/cubo-mybatis-spring-boot-starter \
  -am dependency:tree \
  '-Dincludes=com.alibaba:druid,com.alibaba:druid-spring-boot-starter,com.alibaba:druid-spring-boot-3-starter' \
  -DoutputFile=/tmp/zeka-batch7-druid-reactor-tree-20261104.txt
```

- 最终日志：`/tmp/zeka-batch7-regression-20261104.log`；本次报告核对摘要：`/tmp/zeka-batch7-regression-summary.json`。分项通过日志：`/tmp/zeka-batch7-druid-configuration.log`、`/tmp/zeka-batch7-tenant-green.log`、`/tmp/zeka-batch7-bean-green.log`。
- 独立依赖树日志：`/tmp/zeka-batch7-druid-reactor-dependency-tree.log`；树显示 starter 与 core 均为 1.2.27，无旧 Boot 2 starter。测试报告的实际 classpath 也确认相同结果，避免仅依据 POM 文本判断。
- 数据库使用 H2（Druid 用例为 MySQL 模式），没有连接业务数据库；这不是实际 MySQL、其他数据库方言或 ShardingSphere 集成验收。Druid 的 3 个 Undertow 监控上下文和池均由用例关闭，租户日志子进程已退出；本轮未运行外部 MQ 或历史全量测试。
- Checkstyle 和本批提交范围的 `git diff --check` 通过；PMD 部分跳过，JaCoCo 关闭，仍有既有工具的 `aktStatus is NULL: maximum Iterations exceeded, abort 0` 日志。236/236 只表示定向回归通过，不能视为全部质量门禁或全仓验收。

### 接入变化与保留边界

- **Druid 默认值**：来自正式 Launcher 的 Druid SPI，未移除原有 JUnit 启动标记的跳过规则；测试暂时清除标记以覆盖正式路径，随后还原。其他启动方式需要自行启用相应原生过滤器。直接引用旧 Boot 2 自动配置类型的代码需改为 boot3 包。
- **SQL 策略与自定义池**：`filter.wall.config.multi-statement-allow=true` 可显式放行；`filter.wall.enabled=false` 关闭默认 WallFilter，业务显式 filters 或自定义过滤器仍由业务负责。自定义 DataSource 优先，不强制转换连接池或附加 Druid 防护；现有非基础语句兼容默认值保留。
- **监控页面**：默认关闭并删除固定账号口令，页面关闭不注册辅助去广告过滤器；SQL/Web 统计采集仍保持既有默认。显式开启页面后需由业务选择凭据、IP 规则或网关控制；本批没有增加组件强制鉴权。P0-04 的其他密钥与数据迁移仍待处理。
- **Bean 覆盖**：正式启动器恢复 Boot 默认冲突检查；迁移期可由业务显式设置 `spring.main.allow-bean-definition-overriding=true`。优先通过组件 MissingBean 扩展点定制；不修改专用测试加载器策略。
- **租户日志**：仅删除完整实体输出，不改变 tenantId 的覆盖和 -1 哨兵行为，也不新增租户隔离能力。README 和两个相关 starter Skill 已同步；P0-10 保持部分完成、P0-03 暂缓、P0-08 不整改。

## 第八批实施的验证与接入说明

### 回归结果

2026-11-09 按用户确认实施 P1-10、P1-15、P1-07，保留业务 SPI 扩展和网络显式配置入口，按问题本地提交，不推送。使用 `.tool-versions` 指定的 Temurin 17.0.17+10、根 Maven Wrapper 和显式回归 profile 完成 **clean 联合定向回归：268 个测试，0 失败、0 错误、0 跳过，BUILD SUCCESS**。29 份新 Surefire XML 的计数、结果与生成时间均与本次日志核对一致；前批 236 项再次通过，本批新增 32 项。

| 测试类 | 新增数量 | 验证范围 |
| --- | ---: | --- |
| `AutoServiceIncrementalRegressionTest` | 4 | 真实 javac 的两次编译与 ServiceLoader 调用；一个接口不变时另一个新增、反向顺序、多接口 provider、重复编译、手工资源与已有条目合并 |
| `BuiltinSpiResourcesRegressionTest` | 9 | 内置工厂发现、jdk/javassist 实际编译执行、默认/显式自适应编译、业务 SPI 资源及默认别名、缺失扩展报错、业务 Spring Bean 和自适应工厂链 |
| `NetworkSelectionRegressionTest` | 19 | 独立 JVM 首次选址和缓存；人工 OS 网卡边界覆盖 10/172/192、多网卡、显式前缀/正则/列表、忽略与关闭、无匹配/回环/停用失败、固定 IP API；Launcher 与 Spring 配置优先级 |

先由红测试复现：某个 SPI 接口无新增时后续实现漏登记；内置工厂支持列表为空；资源修正后 JDK/Javassist 实际编译仍受 JDK 17 兼容问题阻断；网络默认偏好、首选路径绕过配置及不可靠兜底。分项验证通过后，执行 clean 联合回归并确认编译输出中没有旧 SPI 资源名。

在根目录复现本次验证：

```bash
JAVA_HOME="$(asdf where java)" \
./mvnw -Pproduction-readiness-regression \
  -pl arco-meta/arco-processor/arco-processor-core,blen-kernel/blen-kernel-spi,blen-kernel/blen-kernel-auth,cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-autoconfigure,cubo-starter/cubo-launcher-spring-boot/cubo-launcher-spring-boot-autoconfigure,cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-autoconfigure,cubo-starter/cubo-mybatis-spring-boot/cubo-mybatis-spring-boot-autoconfigure,cubo-starter/cubo-endpoint-spring-boot/cubo-endpoint-spring-boot-autoconfigure \
  -am clean test '-Dtest=*RegressionTest' \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -Dmaven.test.skip=false -DskipTests=false \
  -Dmaven.test.failure.ignore=false -Djacoco.skip=true
```

- 最终日志：`/tmp/zeka-batch8-regression-20261109.log`；本次新报告核对摘要：`/tmp/zeka-batch8-regression-summary.json`。分项通过日志：`/tmp/zeka-batch8-spi-generation-green.log`、`/tmp/zeka-batch8-builtin-spi-final.log`、`/tmp/zeka-batch8-network-final.log`。
- clean 后 `blen-kernel-spi/target/classes/META-INF/spi/internal/` 仅有当前 Compiler、ExtensionFactory 两份资源；内置 SPI 加载和运行编译测试没有借助额外资源替身，也没有添加模块开放参数。
- 网络仅替换 OS 网卡枚举、地址和连通性边界，真实执行配置解析及公开选址入口；这些是确定性回归，不是实际 10/172/192 三套部署网络或端到端注册发现验收。所有网络与 javac 临时产物在测试目录中，子进程完成后退出；不修改开发者网卡、路由或 DNS。
- 联合回归中 29 次 Undertow 启动/关闭成对；保留 H2 数据读写与既有 HTTP 验收。未连接业务数据库、外部 MQ，也未执行历史全量测试或 Maven 插件的有副作用测试。
- 已执行的 Checkstyle 和本批提交范围 `git diff --check` 通过；PMD 部分跳过，JaCoCo 关闭，日志仍有既有 `aktStatus is NULL: maximum Iterations exceeded, abort 0`。268/268 不等于全部质量门禁、全仓或生产验收。

### 接入变化与保留边界

- **SPI 生成**：无变化接口只影响自身写入，不中断其他服务文件；业务 AutoService 用法与手工资源入口不变。处理器新增的回归 profile 与 cubo-starter 同名，仅隔离测试编译；历史 ProcessorUtilsTest 包名错误以及 P1-09 的自动配置生成范围仍待独立整改。
- **SPI 运行加载**：内置资源改为当前接口和实现全限定名，业务 internal/spi/spiservices 入口与别名保留。JDK 编译器对齐项目 JDK 17；Javassist 使用子加载器定义动态类，以框架选择的加载器为父，通过公开接口交互。没有将此项扩展为运行编译器的全部隔离或类加载器语义重构。
- **网络配置**：不再给 Spring Cloud 或内置 NetUtils 强加 192.168 偏好；保留各自显式配置，两套入口不自动互转。默认忽略值使用 Java 正则；业务可以显式覆盖或清空 NetUtils 忽略规则。保留 useOnlySiteLocalInterfaces=true 时站点本地判断优先于 preferredNetworks 的既有模式。
- **选址兼容变化**：首选和回退都遵守当前规则；没有匹配地址会抛出配置诊断异常，自动选择结果可能变化。成功结果仍缓存，规则应在首次调用前配置；`ZEKA_IP_TO_BIND` 只继续用于 `getIpByConfig()`，不宣称替其他 API 或服务设置监听地址。
- **保留事项**：P0-10 仍部分完成，P0-03 暂缓，P0-08 不整改；P0-04 的其他密钥与迁移、P1-16/17/19 的全量测试与 CI 范围均未据本次局部验收勾选。

## 处理记录

| 日期 | 条目 | 处理人 | 提交 / PR | 验证证据 | 备注 |
| --- | --- | --- | --- | --- | --- |
| 2026-10-28 | P0-01 | Codex | `blen-kernel c2f3cd2`；`cubo-starter 5f8fd8e, f114e71` | `JwtClaimsRegressionTest` 2/2；`JwtCurrentUserServiceRegressionTest` 11/11；Servlet 启动测试 | 已完成；保留业务自定义身份服务优先级 |
| 2026-10-28 | P0-02 | Codex | `cubo-starter f114e71` | `GlobalParameterFilterRegressionTest` 4/4；`ServletIdentityConfigurationRegressionTest` 6/6 | 已完成；默认关闭且四种参数入口一致 |
| 2026-10-28 | P0-06 | Codex | `cubo-starter 561d836` | `SensitiveFieldEncryptionRegressionTest` 4/4，含 H2 实际读写 | 已完成；保留现有加密格式 |
| 2026-10-28 | P0-10 | Codex | `blen-kernel c3a9dfa` | `SnowflakeBuilderRegressionTest` 4/4 | 部分完成；跨实例节点协调、冲突发现和重启验证待完成 |
| 2026-10-28 | P0-11 | Codex | `cubo-starter e5e5b79` | Kafka 注册 2/2；工厂装配 3/3；嵌入式 Kafka 消费和启停成功 | 已完成；不代表其他 MQ 缺陷已修复 |
| 2026-10-28 | P0-12 | Codex | `cubo-starter 1b80371` | 配置装配 2/2；注册表生命周期 2/2；真实 RocketMQ 消费和关闭 1/1 | 已完成；client/ACL 与上游 2.2.3 对齐，保留依赖收敛警告记录 |
| 2026-10-28 | P0-13 | Codex | `cubo-starter 129a143` | 共享处理器 3/3；Kafka 重试、死信与 offset 2/2 | 部分完成；消息键/traceId 日志关联尚未验收 |
| 2026-10-28 | P0-14 | Codex | `cubo-starter 3c8211c` | 并发上下文隔离 2/2，覆盖 KAFKA/ROCKETMQ 类型 | 已完成；错误回调归属及注册上下文无消息残留均通过 |
| 2026-10-28 | 第二批联合回归 | Codex | `cubo-starter 1b80371` | 首批与本批合计 48/48，0 失败、0 错误、0 跳过 | PMD 跳过，Enforcer 有告警；不是全仓全量验收 |
| 2026-10-28 | 回归测试构建 | Codex | `cubo-starter 222e3ac` | 首批整改定向回归 36/36 | 显式 profile 用于隔离历史示例测试编译缺口 |
| 2026-10-28 | P0-03 | dong4j | 不适用 | 用户明确候选清单第 4 项暂缓 | 未修改 HTTP 证书及连接池相关实现 |
| 2026-10-29 | P0-13 | Codex | `cubo-starter 0cc38ff` | 元数据与并发脱敏 4/4；真实 RocketMQ 重投/死信/offset 1/1；既有异常及 Kafka 回归再次通过 | 已完成；traceId 自动生成/跨线程传播及原生容器日志配置不在本项范围 |
| 2026-10-29 | P0-10 | Codex | `blen-kernel fdd58fc` | 新增独立 JVM 配置与节点验证 4/4；既有并发、复用与时钟回拨 4/4 | 部分完成；默认节点配置必填是已确认的兼容性变化 |
| 2026-10-29 | 第三批联合回归 | Codex | `cubo-starter 0cc38ff` / `blen-kernel fdd58fc` | 17 份报告合计 57/57，0 失败、0 错误、0 跳过 | PMD 跳过、Enforcer 既有告警及关闭 JaCoCo 的限制保留 |
| 2026-11-02 | P0-15 | Codex | `blen-kernel e8c6ecc`；`cubo-starter 7e482c7` | 新增缓存/配置 20/20；联合既有身份回归 30/30 | 已完成；默认 1 MiB、超限 413，关闭/排除缓存时不再清洗 JSON 正文 |
| 2026-11-02 | P1-02 | Codex | `blen-kernel ce7b9bc`；`cubo-starter 8a4ff2a` | MVC 异常分派 3/3，code/message 及日志断言通过 | 已完成；修正三种异常处理方法参数 |
| 2026-11-02 | P1-03 | Codex | `blen-kernel c620803`；`cubo-starter db2f98b` | 错误属性/兼容回归 6/6，真实 Undertow 2/2（12 次 HTTP 请求） | 已完成；Jakarta 属性、HTTP 状态、原始 URI 和生产脱敏边界验收通过 |
| 2026-11-02 | 第四批联合回归 | Codex | `blen-kernel c620803` / `cubo-starter db2f98b` | 11 份报告合计 62/62，0 失败、0 错误、0 跳过 | 新增 31 项；Checkstyle 通过，PMD/JaCoCo 跳过及旧工具日志限制保留；非全仓验收 |
| 2026-11-04 | P0-07 第一阶段 | Codex | `blen-kernel f4262e1`；`cubo-starter 3a0276d` | 新增环境与诊断 72/72；真实 Undertow 2 项再次通过 | 部分完成；显式诊断开关、环境识别与响应脱敏完成，CORS/Actuator/全表写入保护待处理 |
| 2026-11-04 | P1-01 | Codex | `blen-kernel 93b5a2f`；`cubo-starter db232a8` | 监听器装配 4/4，真实 Launcher 默认 runner 与业务 runner 均验收 | 已完成；有 runner 才初始化，先定制再启动一次 |
| 2026-11-04 | P1-04 | Codex | `cubo-starter bd75275` | 字典装配与真实预热数据流 7/7，Mapper 边界查询次数及缓存内容均验证 | 已完成；默认 memory/预热与 Jakarta 注入修复，保留业务鉴权责任 |
| 2026-11-04 | 第五批联合回归 | Codex | `blen-kernel f4262e1` / `cubo-starter 3a0276d` | 19 份报告合计 149/149，0 失败、0 错误、0 跳过 | 新增 83 项；静态检查、模型类路径及外部环境边界见第五批说明 |
| 2026-11-04 | P0-07 全表写入保护 | Codex | `cubo-starter ae267aa` | 新增真实 H2 Mapper 回归 13/13，字段加密 4 项再次通过 | 全环境默认启用；保留显式关闭及自定义拦截器 |
| 2026-11-04 | P0-07 Actuator | Codex | `cubo-starter 0e470b5` | Servlet/Reactive 真实 HTTP 回归 24/24 | 默认仅 health、授权后详情、基础 Git；业务显式配置优先 |
| 2026-11-04 | P0-07 CORS | Codex | `blen-kernel 57a642e`；`cubo-starter 20c6d74` | 新增 CORS 28/28，与既有缓存/身份过滤器回归合计 58/58 | 默认关闭、白名单、凭据显式选择；业务过滤器及泛型注册 Bean 优先 |
| 2026-11-04 | 第六批联合回归 | Codex | `blen-kernel 57a642e` / `cubo-starter 20c6d74` | 22 份新报告合计 214/214，0 失败、0 错误、0 跳过 | 新增 65 项；P0-07 完成，P0-10 保持部分完成；质量门禁与运行边界见第六批说明 |
| 2026-11-04 | P1-05 | Codex | `cubo-starter 5f68f2a` | JDBC 8/8，真实 Undertow 监控 HTTP 3/3；reactor 依赖树与实际 classpath 均为 Boot 3 starter/core 1.2.27 | 已完成；默认拒绝多语句、监控页面关闭且无固定凭据，业务显式配置与 Bean 优先 |
| 2026-11-04 | P1-08 | Codex | `cubo-starter 3563acc` | 租户日志及行为 5/5，独立 JVM 真实 debug 日志不含人工敏感标记 | 已完成；仅收敛日志，不改填充规则 |
| 2026-11-04 | P1-06 | Codex | `cubo-starter 087f35e` | 真实 Boot 启动 6/6；显式 true 时有原生覆盖 INFO 日志 | 已完成；默认冲突失败，保留显式配置及条件 Bean 扩展 |
| 2026-11-04 | 第七批联合回归 | Codex | `cubo-starter 5f68f2a` | 26 份新报告合计 236/236，0 失败、0 错误、0 跳过 | 新增 22 项；完成 16、部分完成 1、暂缓 1、待处理 52；质量门禁和运行边界见第七批说明 |
| 2026-11-09 | P1-10 | Codex | `arco-processor d694989` | 真实 javac 增量生成与 ServiceLoader 调用 4/4 | 已完成；保留手工及已有实现合并、多接口 provider；历史测试编译缺口仍隔离 |
| 2026-11-09 | P1-15 | Codex | `blen-kernel 98f1d43` | 内置 SPI 与真实运行编译 9/9；clean 后旧资源无残留 | 已完成；修正资源及必要 JDK 17 编译兼容，业务 SPI 与 Spring 扩展保留 |
| 2026-11-09 | P1-07 | Codex | `blen-kernel 37c7b7a` | 受控 OS 边界与公开选址 API、Launcher/Spring 规则覆盖 19/19 | 已完成；无固定网段偏好，显式配置生效，无匹配时明确失败 |
| 2026-11-09 | 第八批联合回归 | Codex | `arco-processor d694989` / `blen-kernel 37c7b7a` | 29 份新报告合计 268/268，0 失败、0 错误、0 跳过 | 新增 32 项；完成 19、部分完成 1、暂缓 1、待处理 49；验收边界见第八批说明 |
