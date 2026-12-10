# Zeka Stack 组件演进计划

2026-12-09 · 规划稿 · 适用基线为本地 Zeka 3.0.0-SNAPSHOT。本文用于拆分子仓库任务和决定发布范围。表中的验收条件均为后续交付目标；历史验证另行注明。

## 1. 框架接下来要交付什么

本计划汇总 **83 项能力或产品边界**。一个历史模块可能拆为多个用例，多个上游模块也可能归入同一项。下表可直接用于选择本轮投资方向。

| 决策 | 数量 | 范围与优先选择 |
|---|---:|---|
| 新增 | 9 | 首批为数据库迁移样板 D02、运行时 MCP Server A01；第二批为缓存 D04、模型调用 A03；第三批供选择的是对象存储 D10、文件 D11、调度 G04、HTTP 客户端 I01、通知分发 I04 |
| 完善 | 24 | 构建与开发体验 F01–F07、内核 K01–K05、应用入口 T01–T06、MyBatis D01、字典 D03、消息 M01、追踪 G01、指标 G06、AI 契约评测 A05。字典首批交付的是一个缺失的消费样例和接入回归 |
| 暂缓 | 45 | 认证适配 T07、专用数据与报表 D05–D09、消息与可靠性 M02–M09、治理 G02/G03/G05、渠道与应用扩展 I02/I03/I05–I14、AI 客户端与编排 A02/A04、业务层 B01–B14。每项在对应表中给出触发条件 |
| 排除 | 5 | v4 桥接、商业许可及专属打包、厂商摄像头、前端与移动产品、独立产品与模板资产，见 X01–X05 |

按领域查阅：[构建与内核](#build-kernel) · [应用与数据](#application-data) · [消息与治理](#messaging-governance) · [外联与通知](#integrations) · [AI](#ai-runtime) · [业务与产品边界](#business) · [实施与发布](#delivery) · [分批实施清单](#implementation-checklist)。

| 批次 | 下游开发者拿到的能力 | 推荐实施顺序 | 批次结束的标志 |
|---|---|---|---|
| 0　构建与消费基线 | 业务项目能从 Maven 制品启动，维护者能复现失败 | 版本与 BOM → 隔离构建 → SSM 消费冒烟 → 发布候选的依赖检查 | 新工作目录、普通业务包名、隔离的本地 Maven 仓库均能复现；CI 记录实际执行的用例 |
| 1　现有底座与首批新增 | 一个带身份、迁移、字典查询、OpenAPI 的 Servlet 应用；一个可选的业务 MCP Server | REST/身份与 MyBatis → 迁移和 Dict 示例 → 契约 → MCP Server → 第二个业务查询 | HTTP 和 MCP 返回一致；能只选 SSM；开发期 CLI 能检索新 starter；两个消费场景都有回归 |
| 2　生产共性与 AI 调用 | 多实例字典缓存、跨 HTTP/MQ 追踪、可观测的模型调用 | 缓存、追踪可并行；消息回归先跑，再接追踪；模型调用独立验证 | 双实例缓存失效、消息重投、跨服务追踪、模型失败四类场景有可重复证据 |
| 3　集成组件 | 对象存储、文件、调度、外部调用、通知等可选能力 | 按已确定的首个消费方取一项；存储先于文件，通知契约先于渠道，外部调用先于渠道 SDK | 每个新增制品由实际调用方验收；默认 SSM 依赖树和启动条件可与批次 0 比较 |
| 候选　业务与专用技术 | 身份中心、工作流、表单及专用中间件等按场景交付 | 先明确业务端、维护方及可复现用例，再按各行前置条件进入迭代 | 发起项目能提供验收环境和输入输出；未触发的项目只保留在规划里 |

**分工。** Arco 管版本、构建和打包；Blen 管多个组件共同依赖的模型和扩展点；Cubo 提供业务应用可选的技术 starter；Eiko 管具体中间件接入和治理；Domi 承担可独立部署的公共服务；Felo 放领域应用或验证样板。业务能力首次出现时在宿主实现，再决定是否需要独立业务制品。示例消费发布制品，依赖方向始终从应用指向组件。现有 `supports/zeka-stack-api` 可作为第二个消费方，`supports/zeka-stack-webui` 已有插件反馈和统计界面。[仓库分层](../../README.md) · [实际消费方](../../supports/zeka-stack-api/pom.xml) · [现有 WebUI](../../supports/zeka-stack-webui/README.md)

## 2. 对照口径与影响决策的差异

- **取样范围。** v5 读取本地聚合目录及子项目 POM；Atom 读取 GitLab 框架、业务扩展、Guide，并查看 template 和 data-platform 的消费依赖；Zeka 读取本次工作区的 POM、主源码、测试、示例、Skills 和既有整改记录。目录存在、参与聚合、已有回归记录是三种不同状态。此次未执行三套工程的构建或集成测试。
- **版本边界。** v5 的父 POM 声明 Java 8、Boot 2.3.2.RELEASE；Atom 为 Java 17、Boot 3.4.3、Cloud 2024.0.1，项目依赖声明 Spring AI 1.1.1；Zeka 为 Java 17、Boot 3.5.4、Cloud 2025.0.0。参考 v5 的业务语义和 Atom 的拆分与用例，新增依赖以 Zeka 的实际解析树验证。[v5 父 POM](../../../fkh-stack/v5-framework-all/ability/fkh-supreme/pom.xml) · [Atom 项目依赖](../../../atom/gitlab/atom-framework-builder/atom-project-dependencies/pom.xml) · [Zeka 父 POM](../../arco-meta/arco-supreme/pom.xml) · [Zeka 项目依赖](../../arco-meta/arco-builder/arco-project-dependencies/pom.xml)
- **构建与示例。** Zeka 的 BOM 和两种组合器通过 POM 提供能力。SSM 已组合 Servlet REST、MyBatis、Knife4j、Endpoint、Actuator 和基础启动日志。Zeka 根 POM 未纳入 examples，父 POM 默认跳过测试；Atom Guide 当前根 POM 只启用了 AI 样例。两边均应检查具体叶子项目的运行结果。[SSM 组合器](../../cubo-starter/cubo-combiner-spring-boot/cubo-ssm-spring-boot-starter/pom.xml) · [Zeka 根 POM](../../pom.xml) · [Atom Guide](../../../atom/gitlab/atom-framework-guide/pom.xml)
- **容易重复建设的能力。** Zeka 已有 Servlet JWT 身份扩展、Kafka/RocketMQ 统一消息、字典内存缓存、开发期 Go CLI/stdio MCP 和 15 份具体 starter Skill。缺口集中在应用如何接入、双实例一致性、运行时工具和持续回归。Atom 的业务系统里也有字典，MQ 和 Stream 内均能找到 MQTT；按顶层目录名做减法会漏掉这些实现。[既有回归记录](2026-10-28-zeka-stack-production-readiness-remediation-checklist.md) · [CLI 的工具边界](../../supports/zeka-cli/README.md) · [Atom 消息](../../../atom/gitlab/atom-extension/atom-mq-spring-boot) · [Atom 系统管理](../../../atom/gitlab/atom-extension-business/atom-business-system-spring-boot)
- **已知债务。** 11 月 9 日整改清单记录 70 项中的 19 项完成、1 项部分完成、1 项暂缓、49 项待处理。原清单继续作为缺陷台账。新批次只承接触及路径的条目，发布前按当前提交复核状态。HTTP 证书校验 P0-03 已记录暂缓，涉及外联的候选组件单独决定其客户端和发布范围。[整改进度与决策](2026-10-28-zeka-stack-production-readiness-remediation-checklist.md)

### 如何读下面的组件表

每行回答三个问题：上游哪里有、Zeka 已有什么、下一步交付什么。**完善**表示沿用现有组件或制品，**新增**可以是 starter、适配器或示例，具体以落点为准；**暂缓**给出重新立项的触发条件；**排除**标明当前框架的产品边界。批次是推荐顺序，行号用于引用依赖。相同批次且互无依赖的项可并行。

为便于反查，v5 技术组件列省略 `fkh-` 和常见的 `-spring-boot`，Atom 技术组件列省略 `atom-` 和相同后缀，业务列保留 `business-`。Zeka 拟建落点用短名标识能力，具体 Maven 坐标待该项立项时确定。“—”表示在本次对照范围未识别出直接对应能力；“目录”表示已有位置、交付能力仍待实现。

<a id="build-kernel"></a>

## 3. 构建、内核与开发体验

| 编号 · 能力 | v5 | Atom | Zeka 现状 | 决策 · 批次 · 落点 | 前置 | 验收标准 |
|---|---|---|---|---|---|---|
| F01 父 POM、BOM 与发布 | supreme、framework-build、element-dependencies、boot-dependencies | supreme、framework-builder、kernel-dependencies、boot-dependencies | arco-supreme、arco-builder、blen-kernel-dependencies、cubo-boot-dependencies，当前为 SNAPSHOT | 完善 · 0 · Arco 与两个 BOM，建立兼容矩阵和可固定版本的候选制品 | JDK 17、可用制品源 | 干净仓库按父 POM → 内核 → starter 解析；普通消费项目只声明 BOM 和所选 starter；同一候选版本可重建消费结果 |
| F02 构建质量、发布与装配插件 | assist、plugin-common、规则、script、publish、boot-loader、boot、makeself | assist、规则、script、publish、container；另有 Brick 目录 | arco-maven-plugin 含已有插件及 container，后者有生成 Dockerfile/assembly 的 Mojo | 完善 · 0 建立构建回归，2 补打包矩阵 · arco-maven-plugin | F01；历史 P1-11/12/13、P1-19 | 样例并行构建的 assembly 归属正确；违规依赖能使规则测试失败；选定的 Boot 包、容器分发物可启动 |
| F03 注解处理与自动装配登记 | starter-processor 的 annotation/core/sample | processor | arco-processor 同三层，内核另有 SPI 生成与增量回归 | 完善 · 0 验证新 starter 入口，2 扩充回归 · arco-processor | F01；P1-09/10/18 | 两次增量编译后预期配置仍在导入清单；业务普通配置类不会被误登记；关闭组件时上下文可启动 |
| F04 下游测试、样例与 CI | element-test、各组件样例 | kernel-test、framework-guide | blen-kernel-test、7 类聚合样例、定向回归 profile；根构建默认未验证这些样例 | 完善 · 0 · test、examples、CI；按叶子模块建立冒烟入口 | F01；P1-16/17/20 | 普通包名应用从制品启动；CI 显式执行测试并保留报告；改坏断言能使任务失败；外部中间件用隔离实例 |
| F05 组合器与业务起始项目 | enhance-starter | enhance-starter、atom-template | cubo-combiner 下有 framework/SSM 两种组合器，supports API 已消费 | 完善 · 1 · cubo-combiner、examples | F04、T02、D01 | 两种组合器各有依赖树；基础应用不需数据源，SSM 样例可操作数据库；两者均无需 Redis、MQ 或模型密钥 |
| F06 生成器与组件模板 | element-devtools、template | kernel-generator 有目录，kernel 聚合未启用；另有 template | blen-kernel-generator、cubo-spring-boot-templates、示例模板 | 完善 · 2 · 现有生成器、模板、examples | F03、F04、F07，首个手工样例稳定 | 用普通业务包生成 CRUD 并编译；按单 starter 模板生成组件，得到 BOM 接入、可运行示例及可解包 Skill |
| F07 开发期知识、Skills 与 MCP | — | proto-skills、atom-skills；运行时 MCP 见 A01 | supports/zeka-cli、业务 Skill、15 份 starter Skill、站点 | 完善 · 1 随新制品交付 · supports、具体 starter、文档站 | F01，组件已有公开入口 | 发布制品能按完整坐标解出自包含 Skill；CLI 与 stdio MCP 查到同一配置和示例，生成结果通过 make ai-check |
| K01 通用模型、校验、错误与 Web | element-basic/core/common/validation/web | kernel-core/common/validation/web | blen-kernel-common/validation/web；统一响应、异常与校验 | 完善 · 1 · 原内核与 REST，梳理现有公开契约 | F04 | 从样例发起合法和非法请求，实际 JSON、错误码、参数约束与 API 描述一致；历史消费代码可编译 |
| K02 SPI 与自动配置基础 | element-spi/autoconfigure | kernel-autoconfigure、core；无独立 spi 模块 | blen-kernel-spi/autoconfigure，已有 ServiceLoader 验证记录 | 完善 · 2 · 原内核 | F03、F04；P1-15 | 默认实现、业务替换、缺少可选类三种上下文均有回归；增量编译后已有服务仍可发现 |
| K03 身份模型与验签 | element 基础模型，security/rest | kernel-auth、auth、security | blen-kernel-auth，Servlet CurrentUserService 和 JWT 验签已落地 | 完善 · 1 · Blen 身份模型与 Cubo Servlet 接入 | F04；复用 P0-01/02 回归 | 有效身份可读用户与租户；无效身份访问保护资源被拒绝；自定义身份 Bean 生效；业务端授权规则有独立测试 |
| K04 唯一 ID | id，含数据库发号 | id，多种节点来源 | 内核雪花 ID；P0-10 已验证显式节点及正常重启，仍有未结项 | 完善 · 2 · 内核 ID，实现先收敛节点配置与恢复约束 | F04、P0-10 | 两进程不同节点不重复；重复节点和重启叠加时钟回拨按公布策略处理；需要集中发号再评估 B05 |
| K05 通知基础模型 | element-notify | kernel-notify、notice | blen-kernel-notify 有消息模型和操作日志 | 完善 · 3 · Blen 模型，渠道实现见 I04 | 首个分发用例明确，已盘点现有类型 | 一条业务通知能关联消息标识、渠道回执与操作记录；普通内核应用无需加载厂商 SDK |

取证入口包括 [Arco 插件聚合](../../arco-meta/arco-maven-plugin/pom.xml)、[Blen 聚合](../../blen-kernel/pom.xml)、[Cubo BOM](../../cubo-starter/cubo-boot-dependencies/pom.xml)、[examples 聚合](../../cubo-starter-examples/pom.xml) 和 [SkillsJars 方案](2026-05-19-zeka-stack-skillsjars-integration-plan.md)。

<a id="application-data"></a>

## 4. 应用入口、数据访问与存储

| 编号 · 能力 | v5 | Atom | Zeka 现状 | 决策 · 批次 · 落点 | 前置 | 验收标准 |
|---|---|---|---|---|---|---|
| T01 启动与配置 | launcher | launcher | cubo-launcher，已有环境、监听器和 Bean 覆盖策略回归 | 完善 · 1 · Launcher 与启动示例 | F04 | 默认配置和显式 profile 均能启动；业务 runner 只执行一次；错误配置能定位属性 |
| T02 Servlet REST | rest | rest | cubo-rest-servlet，已有响应包装、异常处理、参数注入和请求体边界 | 完善 · 1 · 现有 REST | K01、K03、F04 | 普通业务包名下，成功、参数错误、未认证三类真实 HTTP 响应与声明一致；上传流和请求体上限回归继续通过 |
| T03 OpenAPI 与机器可读契约 | doc，覆盖多类协议 | rest/业务端的接口声明；未识别独立同名 starter | cubo-openapi 的主要实现为 Knife4j；Dubbo 有坐标，协议交付见 I13 | 完善 · 1 · cubo-openapi，与 REST 共用错误定义 | T02、D03；先以 Servlet 交付 | 字典查询、业务分页各导出稳定 operationId、参数和响应 schema；用真实成功及失败响应校验；关闭文档不影响业务接口 |
| T04 日志与操作记录 | logsystem | logsystem | cubo-logsystem 有 Log4j2、record 等入口 | 完善 · 2 · Logsystem | F04、G01 的字段约定；P1-28/29、P2-02 | 同请求的日志能关联 traceId；缺少记录存储时反馈符合配置；样例 JSON 可解析，敏感值不进入记录 |
| T05 管理端点、就绪与停机 | endpoint | endpoint | cubo-endpoint 含 Servlet/Reactive 入口，SSM 引入 Actuator | 完善 · 1 核查暴露范围，2 验证生命周期 · Endpoint | F04、T01；P0-09、P2-04/05 | 在示例实际请求管理路径，公开与受限清单匹配；启动预热和停机时 readiness 转换符合样例约定 |
| T06 Reactive Web | rest 的 Reactive 错误处理 | auth 有 Reactor 客户端，rest 未单列 Reactive starter | cubo-rest-reactive、endpoint-reactive 已有模块；Servlet 身份入口不能直接推定覆盖 Reactive | 完善 · 2 · 现有 Reactive starter 与对应叶子示例 | K03、F04 | 只引入 Reactive 依赖启动；并发请求的身份与错误响应可区分；依赖树不要求 Servlet 容器 |
| T07 独立认证接入、租户与权限策略 | security、rest | auth 的 Servlet/Reactor、security、Sa-Token | K03 提供可信身份，应用仍负责接口授权；domi-auth 为服务目录 | 暂缓 · 候选 · Cubo 可选认证适配；独立发证见 B02 | 确认第二种身份提供方或第二种 Web 栈的真实消费项目 | 现有 JWT 应用无需迁移；新适配端同样通过未登录、租户隔离、权限拒绝和业务 Bean 覆盖用例 |
| D01 持久化与多租户 | mybatis | mybatis | cubo-mybatis，含 MyBatis-Plus、Druid、实体填充、加密及租户示例 | 完善 · 1 · MyBatis 与 examples | F04、K03；涉及历史数据时复核 P0-04/05/06 | MySQL 完成增改查及分页；租户样例隔离两组数据；现有敏感字段读写和全表写保护回归通过 |
| D02 数据库版本迁移 | BOM 管理 flyway-core | flyway；模板和数据平台均显式引入 | 字典示例提供 MySQL 版本化迁移，已验收旧库接管 | 新增 · 1 · examples 的 Flyway 迁移样板，沿用 Boot 配置 | D01、明确由消费方管理的 schema | 空库建表；同版本重启不重复插入；上一版本数据升级后可查询；失败迁移使验收任务失败 |
| D03 数据字典 | — | business-system 内有字典类型、数据与缓存 | cubo-dict 已有类型、值、查询/刷新、内存及关闭缓存实现，独立字典示例已完成 HTTP 和无预热验收 | 完善 · 1 · Dict 与新增叶子示例 | D01、D02、T02 | 预置字典能经 HTTP 查到；特定类型与全部查询均有断言；授权刷新后读到更新，匿名管理请求被拒绝；关闭预热时不查库 |
| D04 通用缓存与多实例失效 | cache | cache，含 JetCache、Redis、Caffeine、锁等 | eiko-jetcache 已提供可选的 Redis 公共字典缓存 | 新增 · 2 · eiko-jetcache 提供中间件接入，字典适配按需引入 | D03、Redis 测试实例；只启用 Eiko 中本次需要的子模块 | 双实例 A 更新后 B 在约定失效时限内读到新值；验证 TTL 和 Redis 中断时的既定策略；memory 模式不依赖 Redis |
| D05 动态数据源 | mybatis 的数据源初始化 | dynamic-datasource 主要以依赖组合提供 | 已有 MyBatis multiple 样例目录及租户样例，实际运行时切库仍待验证 | 暂缓 · 候选 · 先在 MyBatis 示例验证路由 | 同一应用有两套物理库且需要运行时选择 | 两库同名表读写正确；事务内切换被明确处理；连接归还后下一请求无路由残留 |
| D06 MongoDB | mongo | — | 无独立组件 | 暂缓 · 候选 · Cubo Mongo 适配 | 有文档型业务及真实索引需求 | 用业务文档验证写入、条件查询、索引及升级；原生 Boot 配置足够时交付示例 |
| D07 Elasticsearch | es | — | 无独立检索组件 | 暂缓 · 候选 · Cubo 检索适配 | 有索引结构、重建窗口和查询样例 | 在目标集群创建及重建索引，代表性查询命中预期；失败可定位到文档或批次 |
| D08 Excel 导入导出 | — | excel，依赖文件等其他模块 | 无独立组件 | 暂缓 · 候选 · Cubo Excel，优先流式读写 | 出现实际导入或导出模板和数据量目标 | 正常表格可往返；非法单元格定位行列；目标数据量下内存有界；本地流操作无需对象存储 |
| D09 模板报表引擎 | — | excel-engine，模型和模板渲染 | 无独立组件 | 暂缓 · 候选 · 在报表消费方验证，再评估 Cubo | D08，存在普通行列导出无法满足的固定版式 | 用一份真实模板核对合并单元格、公式、总计和导出结果；模板换版有回归 |
| D10 对象存储 | — | oss，提供 OssTemplate | 无独立 S3 兼容组件 | 新增 · 3 · Cubo 对象存储可选适配 | 首个附件消费方、S3 兼容测试端点 | 在测试桶流式上传、下载、删除并校验内容；未配置存储的普通应用正常启动 |
| D11 业务文件与附件 | — | file 的 core 引入 oss | 尚无统一文件接入 | 新增 · 3 · Cubo 提供文件读写入口，归属和授权放消费方 | D10、K03，首个附件场景给出大小和权限约束 | 正常用户可上传下载；越权读取被拒绝；大文件按流处理；存储失败后业务记录状态可查 |

数据库迁移用业务样例验证 Boot 的原生入口即可。Atom 的 Flyway core 引入 `flyway-core` 和 `flyway-mysql`。字典跨实例问题交由 D04，D03 可直接使用已有内存实现。将附件元数据留给业务层，还可以让 D10 独立服务于备份、导出等用途。[Atom Flyway core](../../../atom/gitlab/atom-extension/atom-flyway-spring-boot/atom-flyway-spring-boot-core/pom.xml) · [Zeka 字典接入](../../cubo-starter/cubo-dict-spring-boot/USAGE.md) · [Atom File core](../../../atom/gitlab/atom-extension/atom-file-spring-boot/atom-file-spring-boot-core/pom.xml)

<a id="messaging-governance"></a>

## 5. 消息、调用可靠性与中间件治理

| 编号 · 能力 | v5 | Atom | Zeka 现状 | 决策 · 批次 · 落点 | 前置 | 验收标准 |
|---|---|---|---|---|---|---|
| M01 Kafka、RocketMQ 与统一消息 | mq | mq，另覆盖 MQTT | cubo-messaging 有统一模板、两种 broker、消费生命周期与错误回归 | 完善 · 2 · 保留同一模板，分别维护两个适配和叶子示例 | F04、现有整改 P0-11 至 P0-14 | 单选 Kafka 或 RocketMQ 均能真实发收；消费失败按各自配置重投、恢复或进入死信；并发消息上下文隔离 |
| M02 MQTT | mqtt | mq 的 MQTT provider，stream 另有 MQTT binder | 当前 messaging 发布入口面向 Kafka/RocketMQ | 暂缓 · 候选 · Cubo 可选 MQTT 适配 | 有设备消费方，选定 QoS、会话及断线行为 | 目标设备完成发布订阅、断线重连；重复投递行为可解释；普通 MQ 项目不引入 MQTT 客户端 |
| M03 函数式消息与 Binder | mq 为常规消费方式 | stream，Cloud Stream/函数模型 | 已有 M01，未见独立 Binder | 暂缓 · 候选 · Cubo Stream 适配 | 有使用函数绑定的业务应用 | 单函数完成输入到输出及错误通道测试；与 M01 共存时一条订阅只注册一次 |
| M04 WebSocket | websocket | websocket，基于 Netty | 无独立组件 | 暂缓 · 候选 · Cubo WebSocket | 在线推送应用确定会话归属与鉴权 | 两用户消息互相隔离；断线释放会话；重连后的订阅行为符合协议 |
| M05 设备网络协议 | — | protocol，Netty、解析器及处理器链 | 无通用协议框架 | 暂缓 · 候选 · 先在设备接入方实现，出现复用再进 Cubo | 有目标设备、协议版本与样本帧 | 样本帧解析、半包/粘包及未知消息处理有回放结果；关闭连接后释放资源 |
| M06 进程内事件 | eventbus，主源码目录未见独立实现 | — | 可使用应用事件，跨进程走 M01 | 暂缓 · 候选 · 应用层事件样例 | 有提交后通知等具体时序需求 | 事务提交/回滚的监听行为符合声明；如需持久投递，单独验收持久化方案 |
| M07 业务幂等 | idempotent，一次性 token | 未识别同等通用 starter | 框架消息和缓存各有职责，暂无统一业务结果重放 | 暂缓 · 候选 · 先由业务库实现，语义重合后提炼 Cubo | 应用给出业务唯一键、重复响应、失败重试约定 | 对同键并发调用和消息重投，业务写入符合约定；可查询首次结果；按业务区分可重试和冲突 |
| M08 调用重试 | retry | retry，含超时和渐进等待 | HTTP 工具、MQ 各已有局部重试语义 | 暂缓 · 候选 · 靠近 I01 的调用策略 | 明确哪些操作允许重试及总时间预算 | 可重试错误按预算停止；不可重试操作只调用一次；多层重试不叠加放大调用次数 |
| M09 跨服务事务 | transaction、cloud 中的 Seata 相关封装 | 未见独立同名事务组件 | 已有本地事务及消息，跨服务一致性由业务定义 | 暂缓 · 候选 · 先在领域样例比较本地事务加消息与协调器 | 有跨服务一致性要求、补偿路径及目标中间件 | 用同一业务验证成功、局部失败、恢复及账实核对，再决定是否发布技术适配 |
| G01 标准追踪与上下文传播 | element-tracer 空壳，metrics 有集成线索 | logsystem、rest、mq 有关联信息；无独立 kernel-tracer | blen-kernel-tracer 仅 POM，已有 HTTP 拦截与消息 traceId | 完善 · 2 · Blen 追踪桥接，Cubo 在各协议边界接入 | T02、M01；沿用 P2-01，先选一种标准桥接实现 | 入站 HTTP → 出站 HTTP → 选定 broker 消费者可关联；异步并发不串线；无导出器服务仍能运行 |
| G02 配置与服务发现 | cloud 的 Nacos | cloud 主要为 Nacos 注册和配置 | eiko-nacos 为目录 | 暂缓 · 候选 · eiko-nacos | 有一个生产形态使用 Nacos；先核对 Boot、Cloud 和 Alibaba BOM | 两实例注册、摘除和配置变更可验证；注册中心不可用时按明确策略启动或失败 |
| G03 限流与规则下发 | cloud、sentinel-extend | 在所核对 cloud 模块未见同等规则持久化实现 | blen-kernel-extend 已有 Sentinel/Nacos 源码，父 POM 注释；eiko-sentinel 为目录 | 暂缓 · 候选 · 复核已有实现后归 eiko-sentinel | 有实际限流资源；选 Nacos 持久化时依赖 G02 的环境 | 规则写入后对两实例生效，更新与恢复可验证；普通 Blen 用户不引入治理依赖 |
| G04 分布式调度 | schedule | schedule，XXL-JOB；数据平台已引用 | eiko-schedule 为目录 | 新增 · 3 · eiko-schedule 先接一种执行器 | 有跨实例任务、测试调度中心和任务负责人 | 真实任务注册、触发、失败、重试及优雅下线均有记录；重复触发时业务处理符合任务约定 |
| G05 ZooKeeper | zookeeper | — | 无独立适配 | 暂缓 · 候选 · Eiko | 有明确依赖其原语的服务 | 在隔离集群验证实际使用的选主或监听及会话过期恢复，记录客户端版本 |
| G06 指标、健康与 APM | metrics，含第三方监控方向 | endpoint、logsystem，未见等价通用 APM 制品 | Actuator 已接入；eiko-apm 为目录 | 完善 · 2 · Endpoint/Messaging 先暴露业务可用指标；APM 后端按需接 Eiko | T05、M01；关联链路用 G01 | 示例可观测请求和消费失败计数，维度有界；探针和趋势能识别一次依赖故障；导出后端按配置启用 |

v5 的幂等 token 实现先查缓存再删除。其契约适合讨论一次性提交，订单或消息的幂等还需在业务写入边界验证。对 MQTT，Atom 的两个实现分别面向消息 provider 和函数式 Binder；只有消费模型确定后才需要选择对应适配。[v5 token 实现](../../../fkh-stack/v5-framework-all/coffee/fkh-idempotent-spring-boot/fkh-idempotent-spring-boot-core/src/main/java/com/fkhwl/starter/idempotent/service/impl/TokenServiceImpl.java) · [Atom Stream](../../../atom/gitlab/atom-extension/atom-stream-spring-boot) · [Zeka Sentinel 依赖](../../blen-kernel/blen-kernel-extend/pom.xml)

<a id="integrations"></a>

## 6. 对外集成、通知与应用扩展

| 编号 · 能力 | v5 | Atom | Zeka 现状 | 决策 · 批次 · 落点 | 前置 | 验收标准 |
|---|---|---|---|---|---|---|
| I01 外部 HTTP 客户端与服务调用 | agent 提供 Feign/RestTemplate 适配，原 feign 被替代 | feign 有结果解码、异常处理 | 内核有 HTTP 工具，REST 有服务端契约，缺独立调用适配 | 新增 · 3 · Cubo 客户端适配；首版只选一种调用栈 | 一个真实下游、T02、超时和身份传递约定；核对 P0-03 的适用范围 | 成功、超时、非成功码各有集成用例；仅向约定目的端传递允许的上下文；两端可关联调用记录 |
| I02 动态对接编排 | agent 的业务平台适配 | docking 依赖 script，business-sdk 另承担厂商客户端 | domi-channel 为目录 | 暂缓 · 候选 · domi-channel 或业务方适配 | I01；有频繁变更的渠道映射及版本要求 | 用同一业务输入驱动两种渠道映射并回放；脚本路线另满足 I12 |
| I03 开放接口、应用签名及访问控制 | openness | auth/security 解决身份接入，未见直接等价的开放平台 starter | JWT 用户身份已有，第三方应用接入是不同契约 | 暂缓 · 候选 · Cubo 开放接口适配，应用注册归宿主 | 有合作方、应用身份、请求有效期与配置交接流程 | 合作方签名样例通过；错误应用、过期和重复请求按协议拒绝；可区分用户与应用身份 |
| I04 通知分发与回执 | element-notify、各渠道 | notice、kernel-notify | 内核已有基础消息与操作记录，缺渠道分发入口 | 新增 · 3 · Cubo 通知入口，复用 K05 现有模型 | 首个需记录送达状态的消费方，先选 I05/I06/I07/I08 中一个渠道 | 接受请求、投递成功、被拒绝三种结果可区分；通过业务标识查询回执；只安装选定的渠道 |
| I05 邮件 | email | mail | 有 send-email-batch 开发 Skill，未见业务运行时邮件组件 | 暂缓 · 候选，若被 I04 首选则随批次 3 · Cubo 邮件适配 | 可用 SMTP 测试端点、有邮件业务 | 测试邮箱收到模板邮件；认证失败能归因；日志不含凭据 |
| I06 短信 | sms，多个厂商 | sms，多个厂商 | 无运行时短信组件 | 暂缓 · 候选 · Cubo 通道契约，厂商适配按需发布 | 已选供应方、模板、沙箱或可验证回执 | 模板参数校验、受理号和回执可核对；重复回执只产生一次业务状态变更 |
| I07 钉钉 | dingtalk | 无独立 dingtalk starter | 无运行时通道 | 暂缓 · 候选 · Cubo 通知适配 | I04、实际使用钉钉的消费方 | 指定测试群收到消息，限频和平台拒绝可区分 |
| I08 企业微信 | — | wxwork，机器人等入口 | 无运行时通道 | 暂缓 · 候选 · Cubo 通知适配 | I04、实际使用企业微信的消费方 | 目标应用或测试群收到消息，平台回执与通知记录关联 |
| I09 图形与短信验证码 | captcha | captcha，图形验证码；另有 sms | 无独立验证码组件 | 暂缓 · 候选 · Cubo 认证辅助适配 | 登录或确认流程给出有效期、使用次数；短信方式另依赖 I06 | 合法验证码仅在约定窗口生效；失效、错误和多次使用按规则拒绝 |
| I10 IP 属地 | ip2region | ip2region | 无独立 starter | 暂缓 · 候选 · 先在访问审计消费方使用库 | 有属地业务字段、数据文件更新责任人 | 固定样本解析及未知地址行为可测；数据文件可换版并追溯 |
| I11 二维码 | qrcode | qrcode，读写服务 | 无独立 starter | 暂缓 · 候选 · 优先业务工具方法 | 有实际编码规格或共享渲染要求 | 目标终端能识读生成结果；无效输入有明确反馈 |
| I12 脚本运行 | — | script，Java/JS/Python 引擎 | 无通用业务脚本运行时 | 暂缓 · 候选 · 随具体应用交付 | 有脚本作者、支持语言和执行边界；首个场景只选一种语言 | 固定输入可复现输出；超时任务能结束；版本可回退；记录执行结果 |
| I13 Dubbo RPC 与多协议文档 | dubbo、doc，含 Dubbo 与 agent 文档 | 未见同名通用 starter | OpenAPI 下有 Dubbo 子模块和 starter 坐标，core POM 仅引用 common | 暂缓 · 候选 · RPC 归可选 Cubo 适配，描述归 cubo-openapi | 有 Dubbo 提供者、消费者和接口文档使用方 | 真实调用及错误映射通过；生成文档与实际调用一致；同一应用仅选 HTTP 时无 Dubbo 依赖 |
| I14 状态机 | — | state，基于 COLA 状态机 | 无通用状态机 starter | 暂缓 · 候选 · 先在有状态业务中建模 | 有状态表、合法迁移和持久化边界 | 正常迁移成功；非法和重复事件按约定处理；可由历史数据解释当前状态 |

**拆分外联与渠道。** v5 的 agent 混有平台 SDK、签名、HTTP 与审计；Atom 又分别有 feign、docking、business-sdk。Zeka 先提取 I01 可复用的调用语义，渠道私有模型保留在 B06。这样一个只想调用下游服务的应用无需接入脚本引擎或通知分发。[v5 Agent](../../../fkh-stack/v5-framework-all/coffee/fkh-agent) · [Atom Docking](../../../atom/gitlab/atom-extension/atom-docking-spring-boot) · [Atom 业务 SDK](../../../atom/gitlab/atom-extension-business/atom-business-sdk-spring-boot)

<a id="ai-runtime"></a>

## 7. AI 开发和业务运行时

| 编号 · 能力 | v5 | Atom | Zeka 现状 | 决策 · 批次 · 落点 | 前置 | 验收标准 |
|---|---|---|---|---|---|---|
| A01 业务 MCP Server | — | mcp，有显式标记的 Controller 工具注册与服务端身份策略 | 开发期 stdio MCP 已有；缺 Java 应用业务工具入口 | 新增 · 1 · Cubo 可选 MCP Server starter | K03、D03、T03；先在 Zeka BOM 上验证一种传输和一套兼容依赖 | 标准客户端能发现并调用显式开放的查询；管理方法不可发现、不可调用；匿名访问受限工具被拒绝；第二个业务查询可复用；无需模型密钥 |
| A02 业务 MCP Client | — | mcp 有同步/异步客户端聚合 | 缺 Java 应用调用远程工具的组件 | 暂缓 · 候选 · 独立于 Server 的 Cubo Client 适配 | 有 Zeka 服务需要消费外部 MCP 工具，明确端点与超时 | 一次发现和调用成功；远端超时、工具变更可诊断；仅使用 Server 时不创建出站连接 |
| A03 模型调用与观测 | — | ai，有 ChatClient 工厂、模型注册等 | 缺应用侧模型 starter，IDE 插件是独立使用场景 | 新增 · 2 · Cubo AI，先接一个提供方 | F01、首个推理用例及一个可联调模型；工具用例复用 A01 的业务样本 | 离线 stub 可回归，真实模型完成一次调用；超时、提供方错误、用量可辨；普通服务不加载 AI 自动配置 |
| A04 多模型、ReAct、记忆与工具编排 | — | ai 有 ReAct、工具聚合、上下文裁剪；持久会话在 business-ai-chat | 缺业务运行时编排 | 暂缓 · 候选 · 技术适配在 Cubo AI，持久状态见 B13 | A03、至少一个多步任务与评测样本；远程工具需要时接 A02 | 同一评测集验证任务结果、工具选择和终止条件；达到时间或调用预算后停止；可查看每步结果 |
| A05 契约驱动开发与评测 | doc 为人读接口说明 | guide、template 提供样本；未核到相同的 Zeka 契约工具链 | 有 arch.md、生成脚本、Skills、CLI，3 月计划提出 AI Contract 和评测 | 完善 · 1 做首个样本，2 扩充 · OpenAPI、supports、文档站 | T03、F07 | 从同一 API 描述生成或编写的客户端能调用字典和分页；契约字段改名使检查失败；评测样本可离线重跑 |

首批只需要支持“业务查询可以被显式发布”。建议工具绑定业务服务并在 MCP 入口建立与 HTTP 等价的调用身份和授权检查；直接调用方法时须验证应用级访问规则确实生效。工具发布、工具消费、模型推理三项分别选择，发布查询工具的业务应用可以独立上线。[Atom 工具注册实现](../../../atom/gitlab/atom-extension/atom-mcp-spring-boot/atom-mcp-spring-boot-autoconfigure/src/main/java/io/github/atom/extend/mcp/autoconfigure/AtomMcpControllerToolsAutoConfiguration.java) · [Zeka AI Native 原始目标](2026-03-18-zeka-stack-v3-ai-native-plan.md)

<a id="business"></a>

## 8. 公共服务、业务组件与产品边界

这一层的决策单位是可以交付给业务方的能力。Atom 的 business-system 已经关联缓存、验证码、文件、Excel 等多个制品，直接引入会同时决定 Zeka 的存储、认证和渠道选型。首个领域需求在宿主交付；有共享边界后再拆服务或发布业务 starter。[Atom 业务扩展聚合](../../../atom/gitlab/atom-extension-business/pom.xml)

| 编号 · 能力 | v5 | Atom | Zeka 现状 | 决策 · 批次 · 落点 | 前置或触发条件 | 验收标准 |
|---|---|---|---|---|---|---|
| B01 系统管理、用户与角色 | agent 有平台接入，未识别通用用户中心 | business-system 含用户、角色、字典、附件等 | domi-ums 为目录；Dict 已独立 | 暂缓 · 候选 · domi-ums，按需消费 Dict | K03、D01/02，有共享用户目录需求 | 两个应用可按约定查询同一用户/角色；租户隔离可验证；角色变更后授权结果更新 |
| B02 独立身份中心 | security 为应用接入 | auth-center 是部署产品，auth 为接入组件 | domi-auth 为目录，消费端身份能力已在 K03 | 暂缓 · 候选 · domi-auth 服务 | 有统一发证/登出需求，确定身份来源和接入协议 | 两个独立应用完成登录、续期及注销；已撤销会话按约定失效；服务可单独部署升级 |
| B03 网关与轻量入口 | cloud、security 提供部分相关能力 | 已有认证客户端/转发能力，未识别同边界的双网关 | domi-gateway、domi-gateway-lite 为目录 | 暂缓 · 候选 · 先实现有真实消费者的一种网关形态 | 有多个后端的路由、身份和边缘部署需求 | 一条受限路由及一条公开路由行为正确；下游超时可追踪；确有资源/功能差异再拆 lite |
| B04 审计查询与日志中心 | logsystem、agent 审计 | logsystem、business-system | domi-logcat 为目录，Cubo 已有 record | 暂缓 · 候选 · domi-logcat | T04、G01；需要跨应用查询与留存 | 能按业务标识/traceId 检索，权限限制生效；留存到期可验证 |
| B05 集中发号 | id 有数据库发号 | id 有多种提供者 | domi-uid 为目录，K04 处理进程内 ID | 暂缓 · 候选 · domi-uid | 有跨语言、统一分配或数据库号段需求 | 目标并发下不重复；节点重启后可恢复；服务不可用时调用结果符合协议 |
| B06 渠道服务与厂商 SDK | agent、平台适配 | business-sdk 包含 IoT、视频等接入 | domi-channel 为目录 | 暂缓 · 候选 · domi-channel/消费方私有适配 | I01、实际的厂商接口和交付方；动态映射需要时才接 I02 | 一个渠道从业务请求到回执可回放；其凭据、DTO、依赖不进入普通 starter |
| B07 工作流与审批 | — | business-workflow，使用 Flowable | 无通用业务模块 | 暂缓 · 候选 · 独立 Domi 工作流服务或消费方业务模块 | 有真实审批流程、身份源及数据库迁移 | 流程发布、提交、审批、退回、历史查询走通；已运行实例在流程换版后可追溯 |
| B08 动态表单与表单中心 | — | business-dynamic-form 偏映射与历史；business-form 有定义、实例、绑定、回写审计 | 无独立表单模块 | 暂缓 · 候选 · 宿主先选一种表单模型 | 有实际表单、渲染端和版本兼容要求 | 同一份定义可渲染、校验、保存并回显；旧实例按原版本读取；需要回写时可查审计 |
| B09 规则编排 | — | business-liteflow，含编排和执行记录 | 无独立编排模块 | 暂缓 · 候选 · 在消费方验证 LiteFlow | 存在频繁变动且需要业务配置的执行链 | 给定输入可重放执行路径；换版、失败节点、回退结果可核对 |
| B10 工单 | — | business-order 为周期/非周期工单 | Felo 没有对应实现 | 暂缓 · 候选 · 独立领域应用 | 有实际工单生命周期；需要时依赖 I14/G04 | 建单、派单、处理、关闭可追溯；周期工单不会因重触发重复生成 |
| B11 商城与支付 | pay | business-order 属工单；通用扩展未见支付组件 | felo-mall、felo-pay 为目录 | 暂缓 · 候选 · felo-pay 先验证支付领域，felo-mall 随真实商城需求 | 有交易发起方、渠道沙箱与对账样本；参考 M07 | 支付下单、回调、重复通知和对账结果一致；商城订单与支付状态可分别查询 |
| B12 模型与工具管理 | — | business-ai，管理模型、智能体、技能、MCP 及任务配置 | 无运行时 AI 管理服务 | 暂缓 · 候选 · 独立业务服务 | A03；有多人管理、租户隔离和配置审计需求 | 配置按租户生效，版本可回溯；模型凭据与查询响应分离；变更可以撤回 |
| B13 AI 对话与持久会话 | — | business-ai-chat，含会话、事件、检查点及工具台账 | 无对应业务模块 | 暂缓 · 候选 · 宿主对话业务，复用 Cubo AI | A03、身份与数据保留约定；多步任务再接 A04 | 会话隔离、历史恢复、取消运行可复现；工具执行结果能与会话事件对应 |
| B14 业务制品版本管理 | — | business-boot-dependencies | 目前只有技术 BOM，没有待统一发布的一组业务制品 | 暂缓 · 候选 · 有独立业务 starter 后单设业务 BOM | 至少有需要一起验证兼容性的业务制品 | 消费方可独立锁定业务版本；只引技术 BOM 的项目不带业务表、权限或模型依赖 |

| 编号 · 边界 | v5 | Atom | Zeka 现状 | 决策与落点 | 依赖及边界验收 |
|---|---|---|---|---|---|
| X01 历史 v4 兼容 | element-bridge、boot-dependencies-v4 | — | 无对应消费目标 | 排除 · 老系统自行维护兼容边界 | 若出现历史客户另立迁移项目；新应用依赖树无 v4 桥接 |
| X02 商业许可与专属打包 | — | kernel 的 license 系列、license starter、license-service、BUILD 门与 Brick 打包 | Zeka 已有独立构建和分发链路 | 排除 · 商业许可与专属打包归其所属产品 | Zeka 构建、启动、任务与消息处理不要求 Atom 许可服务 |
| X03 摄像头与水印相机 | — | camera、camera-watermark | 无核心消费方 | 排除 · 厂商实现留在具体集成项目 | 如有设备项目，通过 B06 接入；通用 BOM 不引厂商 SDK |
| X04 前端与移动产品 | — | webui-kernel/extension/template、appui | 已有插件业务 WebUI，IDE 插件独立维护 | 排除 · 独立产品线可消费 T03 的后端契约 | Java 框架发版无需联动发布前端组件库、IDE 插件或移动端 |
| X05 产品、空模板与演示资产 | — | GitHub 产品、proto-skills、atom-skills、待删 Electron 模板、个人数据平台 | supports 维护框架所需开发工具 | 排除 · 产品可提供验收场景；源码目录清单见原对照 | 对照产品仅提取实际消费契约；不纳入框架 reactor。atom-template 的起始项目模式由 F05 承接 |

<a id="delivery"></a>

## 9. 从组件表拆到迭代与发布

### 首批工作包

以下估算按一名熟悉仓库的 Java 开发者、制品源可用、测试机可启动 MySQL 计算。第一至第五包合计 **14–24 人日**，是用于安排首批工作的范围估算。第二批以后按选定适配器和实际环境重新估算。

| 工作包 | 建议负责仓库 | 输入与交付 | 结束条件 | 估算 |
|---|---|---|---|---|
| 1　给框架建立下游基线 | Arco、Blen、Cubo、examples | 按固定提交构建所需制品；在单独的本地 Maven 仓库解析 BOM；以普通业务包名启动 SSM 样例。复核 P1-14、16、17、20 | 保存依赖树、样例启动结果和 Surefire 测试数；断言故意失败时 CI 变红。遇到包名隐式约束，定位到拥有该行为的组件 | 2–4 人日 |
| 2　发布可升级的 Dict 样例 | examples 主责，按实测修复 Dict/REST/MyBatis | 参考已有字典 SQL，为样例维护初版和一次升级；接入业务授权。使用独立测试库和固定样本 | 空库、旧库、再次启动均通过；查询可见更新，未授权的刷新被拒绝；另测 memory 和关闭预热 | 3–5 人日 |
| 3　校准 HTTP 契约 | Cubo OpenAPI/REST、examples | 核对真实响应包装、错误结构及分页。普通列表用 Dict，分页用 supports API 现有 Project 查询作为第二个样本 | 导出规范与真实响应自动比对；改动响应字段后测试能报出差异；保存一份可比较的契约样本 | 3–5 人日 |
| 4　新增 MCP Server | Cubo、examples | 在隔离样例上验证 Spring AI/MCP 与当前 BOM；选一种传输；引入可选 starter；仅注册显式声明且有鉴权测试的字典查询 | 真实客户端与样例完成握手、列工具、成功调用和拒绝调用；用工具名直接请求管理操作也不会执行；普通 SSM 的依赖树保持原有边界 | 4–7 人日 |
| 5　第二消费方与制品验收 | supports、Cubo、examples | 在 supports API 的独立测试配置接入项目分页查询；为具体 starter 生成 Skill，按现有发布链路做候选包 | 两个消费方分别从制品解析并调用；CLI/站点/Skill 的坐标和属性一致；不需改生产配置便可重跑 | 2–3 人日 |

工作包 1 → 2 → 3 可以先作为“普通 Java 服务样板”交付。工作包 4 的依赖解析试验可以提前，正式接入在身份与契约验收后进行。若当前 BOM 无法同时满足所选 MCP 传输与现有 SSM，保留依赖树和最小复现，改选兼容版本或独立发布可选适配，前三包仍可交付。跨子仓库提交按提供方先出候选制品、消费方验证、最后更新总仓库子模块指针推进。[当前 BOM](../../cubo-starter/cubo-boot-dependencies/pom.xml) · [第二消费方分页接口](../../supports/zeka-stack-api/src/main/java/dev/dong4j/zeka/stack/api/project/controller/ProjectController.java)

### 后续批次如何拆单

| 工作包 | 主责与前置 | 首次交付范围 | 何时扩展 |
|---|---|---|---|
| 2A　消息与追踪 | Cubo Messaging、REST、Blen；F04 后开始 | 先复跑 Kafka/RocketMQ 原有回归，再选一种 broker 打通 HTTP → MQ，联动 T04/T05/G06 记录日志与指标 | 第一条链路可定位失败后，再覆盖第二种 broker 和更多异步执行器 |
| 2B　缓存 | Eiko、Cubo Dict；D03 后可与 2A 并行 | 一个 Redis 后端、一个 Dict 适配、两个应用实例和一次失效测试 | 有第二类缓存消费者后再决定通用 API；锁、限频、Lua 需求单独评估 |
| 2C　模型调用 | Cubo AI；F01 和模型环境就绪 | 一种提供方、超时与用量、一套离线样本、一次在线联调 | 收到第二种模型或多步任务需求后再启动 A02/A04 |
| 2D　工程与内核质量 | Arco/Blen 与受影响的 Cubo 模块 | 依次处理与样例有关的插件/生成器回归、Reactive 隔离、ID 未结项；按组件提交证据 | 各项可独立发版，雪花 ID 的约束未验证前按 P0-10 记录支持边界 |
| 3A　存储与文件 | Cubo、附件消费方；D10 → D11 | 先发布存储读写，再由消费方落文件归属和授权 | 新的存储端、Excel 模板或报表分别按 D08/D09 的需求立项 |
| 3B　调用与通知 | Cubo、渠道消费方；I01 和 I04 可各自启动 | 一个 HTTP 客户端、一个通知分发用例和一种实际渠道。接入 I04 时同步核对 K05 基础模型 | 出现相同的超时/重试或第二个渠道后，分别进入 M08 或其他通知适配 |
| 3C　任务调度 | Eiko、任务消费方；可与 3A/3B 并行 | 一种执行器和一条真实任务，先验证注册、失败、下线 | 确认有第二种调度器需求后再设计跨引擎抽象 |
| 候选业务 | Domi/Felo 与发起团队 | 先写领域用例和数据所有者，再选择 B 表中的服务；工作流与规则编排可分别立项 | 需要多个应用复用时再提取 API、业务 starter 或业务 BOM |

### 验收证据与发布范围

1. **构建证据。** 记录 JDK、子仓库提交、实际解析的 BOM 和依赖树。CI 显式设置 `-Dmaven.test.skip=false -DskipTests=false -Dmaven.test.failure.ignore=false`，核对预期测试类和非零用例数。现有 `production-readiness-regression` 用于已定义的定向用例；新增消费方冒烟由单独任务执行。运行命令及外部服务要求随对应叶子样例维护。
2. **下游证据。** 每次修改默认行为，至少复跑本次受影响的已有消费路径和新样例。组件有开关时，覆盖未引入、显式启用和业务实现覆盖。Kafka、RocketMQ、Redis、MySQL 和模型分别写明使用真实服务还是测试替身，验收报告保留实际执行范围。
3. **跨仓库证据。** 新技术 starter 同步登记适用 BOM、条件装配、配置元数据、消费示例和自包含 Skill。从实际消费工程运行 `./mvnw com.skillsjars:maven-plugin:0.0.7:extract -Ddir=.cursor/skills`；从总仓库运行 `make ai-check` 和 `make zeka-cli-test`。中间件和独立服务按自己的发版单元验收。
4. **上线范围。** 每一批复核受影响的生产整改项。身份与存储涉及历史密钥或数据格式时先验证兼容与迁移；对外暴露的 REST/MCP/端点验证实际授权。已知未决项写入该制品的发布说明，并说明受影响的配置和调用路径。[生产整改清单](2026-10-28-zeka-stack-production-readiness-remediation-checklist.md)

## 10. 如何追溯这份清单

| 来源 | 本地取样基线与用途 |
|---|---|
| v5 | 本地为多仓聚合，coffee POM 启用 37 个顶层模块；用于核对历史能力与接口语义。例：MQ 子仓库 `57eac39`。[coffee 聚合](../../../fkh-stack/v5-framework-all/coffee/pom.xml) · [element 聚合](../../../fkh-stack/v5-framework-all/band/fkh-element/pom.xml) |
| Atom | extension `f9c06c3e` 的 40 个通用模块、extension-business `64f56b7` 的 10 个业务模块；kernel `eff686f`、Guide `f99559b`。template 和 data-platform 的实际依赖用来校验哪些组合被消费。[通用扩展](../../../atom/gitlab/atom-extension/pom.xml) · [业务扩展](../../../atom/gitlab/atom-extension-business/pom.xml) · [模板依赖](../../../atom/gitlab/atom-template/atom-template-server/pom.xml) · [数据平台依赖](../../../atom/atom-data-platform/atom-data-platform-server/pom.xml) |
| Zeka | 总仓库 `c921317`；supreme `9aec6a7`、builder `c3fbe21`、processor `d694989`、Maven 插件 `70af91c`、Blen `37c7b7a`、Cubo `5f68f2a`、examples `20947e0`、supports `96d8162`。examples 工作区另有本地变更，提交号用于定位仓库版本。[Cubo 聚合](../../cubo-starter/pom.xml) · [Eiko 模块启用状态](../../eiko-orch/pom.xml) · [Domi](../../domi-suite/pom.xml) · [Felo](../../felo-space/pom.xml) |
| 既有文档 | 目录与产品清单沿用原对照。3 月 AI Native 方案提供目标，10 月 AI 工具审计和生产整改清单分别提供已交付工具与有日期的历史回归记录。[原始三方对照](2026-12-09-v5-zeka-atom-comparison.md) · [AI 工具审计](2026-10-23-zeka-stack-ai-tools-audit.md) · [生产整改记录](2026-10-28-zeka-stack-production-readiness-remediation-checklist.md) |

上表外部仓库链接按当前工作区的同级目录组织。只有 Zeka checkout 的读者，可以用文中的仓库名、模块名和提交号在对应源码中定位。

<a id="implementation-checklist"></a>

## 11. 分批实施清单

下列 33 个复选框与能力表使用同一编号，每项在**最终验收的批次**勾选一次。F02、F03 从批次 0 开始，T05、A05 从批次 1 开始，四项在批次 2 收尾。每项列出主改仓库及配合仓库；`eiko-jetcache`、`eiko-schedule` 各自是子仓库，`eiko-orch/pom.xml` 由总仓库维护。[子仓库清单](../../.gitmodules)

依赖编号指向能力表；写明“字段约定”或“验证入口”时，取得相应产物即可开工。验收证据可以是消费项目的测试报告、实际响应、依赖树或联调记录。参考模块用于查对应的代码或样例；F07 的 Atom 样例只供核对工具接入，开发期 Skill 和知识生成沿用 Zeka 现有工具链。新 starter 的制品、BOM 与 Skill 验收统一沿用第 9 节。

### 批次 0 · 构建与消费基线（2 项完善）

本批同时启动 F02 的并行构建回归和 F03 的自动装配入口验证，保存两份报告即可进入批次 1。这两项的完整打包、增量编译验收在批次 2 勾选。

- [x] **F01 · 完善 · 固定父 POM 和 BOM，验证候选制品可消费**

  - **改动仓库**　`arco-meta/arco-supreme`、`arco-meta/arco-builder` 维护版本与构建基线；`blen-kernel`、`cubo-starter` 维护各自 BOM。
  - **依赖**　无清单前置项。准备仓库指定的 JDK 17 和可读写的测试制品仓库。
  - **验收**　从空 Maven 本地仓库发布并解析同一组候选版本。另建普通业务包名的消费项目，仅声明 BOM 和所选 starter，连续两次解析得到相同的关键依赖版本，保存依赖树。参考 [Atom atom-project-dependencies](../../../atom/gitlab/atom-framework-builder/atom-project-dependencies)、[v5 fkh-framework-build](../../../fkh-stack/v5-framework-all/ability/fkh-framework-build)。

- [x] **F04 · 完善 · 让下游样例真正进入 CI**

  - **改动仓库**　`cubo-starter-examples` 主改叶子样例和消费侧 CI；`blen-kernel` 提供 `blen-kernel-test`，`cubo-starter` 维护定向回归入口。
  - **依赖**　F01。
  - **验收**　使用独立 Maven 本地仓库和隔离的测试服务启动普通包名的 SSM 应用。检查预期测试类与非零用例数，临时改坏断言确认 CI 失败，恢复后确认通过并保存两次报告。参考 [Atom atom-kernel-test](../../../atom/gitlab/atom-kernel/atom-kernel-test)、[Atom atom-framework-guide](../../../atom/gitlab/atom-framework-guide)。

#### 2027.2.28 实施记录

| 项目 | 已取得的证据 | 验收状态 |
|---|---|---|
| F01 | 总仓库 `8fa61f6` 固定六个生产子仓库提交，使用 Wrapper 和 Temurin 17 构建 137 个候选 POM/JAR。两个空本地仓库各解析出 184 条相同坐标；消费端核对实际下载的框架 POM/JAR 来自候选仓库，SHA-256 与清单一致。 | 本地通过。 |
| F02 | 旧插件的确定性交错用例中，应用预期 `DELOPY` 却读到 `DEPEND`。旧制品在同一 reactor 的 `-T1` 下通过，本次 `-T12` 将 lib 送进重打包并因缺少主类失败。改为在当前 MavenProject 传递模块类型后，隔离用例通过，实测 `-T1`、`-T12` 均通过。应用入口为 `example.app.ParallelApplication`，只有 app 生成 assembly 和原始 JAR 备份，两组打包的 JAR 条目和 assembly 摘要一致。 | 批次 0 并行回归通过。批次 2 再验收规则与分发物。 |
| F03 | JDK 17 从空目录编译，imports 仅含正常配置，带 `@AutoIgnore` 的配置被排除。用候选处理器重新编译 OpenAPI 模块，classes 中生成的 imports 与打包内容字节一致，两条登记与 F01 候选 JAR 相符。下游通过同一份重建 JAR 自然加载，默认开启、显式关闭两个用例均通过。另在独立副本移除 imports，默认发现用例按预期失败（期望 1 个主配置 Bean，实际 0 个）。 | 批次 0 装配入口通过。批次 2 再验证登记范围与增量编译。 |
| F04 | 独立 `example.consumer` 应用只直接依赖一个 Zeka starter，实际 HTTP 请求经 MyBatis 查询 H2。指定的 Surefire 用例通过；临时改坏结果断言后恰有一次断言失败，恢复后通过，红绿报告分别保留。另以普通 smoke 入口运行错误断言，进程退出码为 1；使用新的空仓库并直接从 Maven Central 解析第三方依赖，正常断言再次通过。 | 本地与 GitHub Actions 均通过。2026-12-09，托管任务首次运行耗时 4 分 28 秒。[运行 #1](https://github.com/zeka-stack/cubo-starter-examples/actions/runs/48327897147) |

在总仓库根目录复现以下命令。每次新的候选构建选一个新的 `OUT`，后续消费步骤共用该路径。可按需设置 `BATCH0_MIRROR_URL` 读取第三方 Maven 镜像。本地这次使用第三方缓存作文件镜像，生产者和每次验收的 Maven 本地仓库都从空目录开始。生产者跳过 Java 历史测试，F04 单独开启下游测试。 生产者构建成功，历史 PMD 分析仍会记录 `aktStatus is NULL`，本批未验收规则分析质量。

```bash
export JAVA_HOME="$(asdf where java)"
batch_dir="$(mktemp -d)"
make f01-stage OUT="$batch_dir" VERSION=2027.2.28
make f01-verify OUT="$batch_dir" VERSION=2027.2.28
make f02-parallel OUT="$batch_dir" VERSION=2027.2.28
make f03-autoconfig OUT="$batch_dir" VERSION=2027.2.28
make f04-smoke OUT="$batch_dir" VERSION=2027.2.28
make f04-red-green OUT="$batch_dir" VERSION=2027.2.28
```

`manifest.json` 记录源码提交、构建环境和制品摘要。两份依赖树在 `resolve-{a,b}/run-*/tree.json`，坐标在各自的 `coordinates.txt`，红绿报告在 `red-green/run-*/{red,green}.xml`。CI 从固定的框架提交和当前待测 examples 提交检出源码，执行相同步骤并归档日志和报告。本次托管任务从验收分支检出 examples 提交 `dcec0be`，公开基线 `b67d47d` 的六个生产子仓库 SHA 与本地 `8fa61f6` 完全一致。[消费工程](../../cubo-starter-examples/ci/ssm-consumer/pom.xml) · [执行入口](../../cubo-starter-examples/ci/batch0.py) · [CI 工作流](../../cubo-starter-examples/.github/workflows/batch0-consumer.yml)

F02 从工作区源码构建插件并安装到本次运行的隔离仓库，串行和并行各用一份干净样例。`f02/run-*/` 下保留隔离测试 XML、两份 Maven 日志及 `packaging.json`。F03 在 `f03/run-*/` 下保留编译与消费测试 XML，以及登记项、处理器和运行时 JAR 摘要 `autoconfig.json`。两项均在本地以 Wrapper 和 Temurin 17 验收。下述 GitHub Actions 归档对应 F01、F04。[并行构建样例](../../arco-meta/arco-maven-plugin/src/it/parallel-module-types/pom.xml) · [下游装配验证](../../cubo-starter-examples/ci/ssm-consumer/src/test/java/example/consumer/OpenApiDiscoveryTest.java)

已下载并核对远端归档：清单记录 137 个候选制品，两次解析的 184 条坐标逐字节一致，其中 29 条属于 Zeka。三份 Surefire XML 各执行一次 `SsmConsumerSmokeTest.servesDatabaseProbe`。普通测试和恢复后的测试均通过，故意改坏断言的测试按预期产生一次 `AssertionFailedError`，错误数和跳过数均为零。[远端测试归档](https://github.com/zeka-stack/cubo-starter-examples/actions/runs/48327897147/artifacts/16295399994)

### 批次 1 · 业务底座、字典与 MCP Server（2 项新增、9 项完善）

K01、K03、T01 可并行。Dict 能查询后再校验 OpenAPI，随后发布 MCP 工具。本批还需用 T05 核对端点暴露范围，用 A05 留下第一份离线契约样本；这两项在批次 2 完成全部验收。

2026-12-09 本地实测使用总仓库 `bbac6ed` 固定的生产者提交、Temurin 17.0.17 和 Maven Wrapper 3.9.12。F01 新构建了 `2027.2.28` 的 137 个候选制品。三项从独立空 Maven 仓库解析依赖，逐项复核了实际用到的框架 JAR 与 POM 的 SHA-256。复现时在仓库根目录选择新的输出目录；已有候选目录可直接执行第二条 Make 命令。

```bash
export JAVA_HOME="$(asdf where java)"
export PATH="$JAVA_HOME/bin:$PATH"
batch_dir="$PWD/target/batch1"
make f01-stage OUT="$batch_dir" VERSION=2027.2.28
make -k -j3 k01-contract k03-identity t01-launcher OUT="$batch_dir" VERSION=2027.2.28
```

每个目标也可单独执行。本次用 `BATCH0_MIRROR_URL` 指向第三方依赖的本机文件缓存。原始 Maven 日志、Surefire XML 和启动日志保存在 `OUT/{k01,k03,t01}/run-*/`。下列归档 XML 保留实际执行的用例名称、计数和耗时，完整报告留在各自运行目录中。 新增消费侧用例后，使用同一候选仓库复跑 F04，原有 HTTP → MyBatis → H2 冒烟通过（本机报告为 `smoke/run-9bjmqzyc/green.xml`）。

- [x] **K01 · 完善 · 固定响应、错误和参数校验契约**

  - **改动仓库**　`cubo-starter-examples/ci/ssm-consumer` 验证 Blen 与 Cubo REST 的公开契约，`supports/zeka-stack-api` 修复历史应用的 JDK 17 编译兼容性。
  - **依赖**　F04。
  - **验收**　同一普通业务包名样例覆盖合法请求、字段校验失败和业务异常，对照约定检查 HTTP 状态、响应包装和错误码；已有消费代码能重新编译。参考 [v5 fkh-element-validation](../../../fkh-stack/v5-framework-all/band/fkh-element/fkh-element-validation)、[Atom atom-kernel-web](../../../atom/gitlab/atom-kernel/atom-kernel-web)。

  - **HTTP 验收 · 2026-12-10 通过**　Temurin 17.0.17 运行 `make k01-contract`，4 个真实 HTTP 用例全部通过，失败、错误、跳过均为 0。普通 DTO 和显式 Result 各只有一层包装。成功、空白字段、业务拒绝均返回 HTTP 200，业务码分别为 2000、4100、4701。[HTTP 契约](../../cubo-starter-examples/ci/ssm-consumer/contracts/k01.md) · [4 个 HTTP 用例报告](reports/2026-12-09-batch1/k01.xml)
  - **历史应用编译 · 2026-12-10 通过**　上次在 JDK 17 下编译失败的两处 `List.getFirst()`，均已在原有非空判断后改为 `get(0)`。本次用相同的 `2027.2.28` 候选制品执行 `clean compile`，成功编译 113 个 Java 源文件。`ModelCatalogService.class` 和应用入口类的 class 主版本均为 61。该编译验收使用 `-Dpmd.skip=true`，上次默认构建报告的 56 条存量 PMD 违规另行处理。此次运行解析的 108 个框架制品摘要与 F01 清单一致。本机报告目录为 `k01/run-5foq22uj/`，含 `legacy-api.log` 和 `summary.json`。[修复位置](../../supports/zeka-stack-api/src/main/java/dev/dong4j/zeka/stack/api/plugin/model/service/ModelCatalogService.java)

- [x] **K03 · 完善 · 复用可信身份与业务授权入口**

  - **改动仓库**　`blen-kernel` 的 auth；`cubo-starter` 的 Servlet REST 和自动配置；授权规则在 `cubo-starter-examples` 验证。
  - **依赖**　F04。
  - **验收**　真实 HTTP 请求中，有效身份取得预期用户与租户，无效身份访问受保护资源被拒绝；换成业务自定义 `CurrentUserService` 后仍通过。复跑既有 P0-01/02 回归。参考 [Atom atom-kernel-auth](../../../atom/gitlab/atom-kernel/atom-kernel-auth)、[Atom atom-auth-spring-boot](../../../atom/gitlab/atom-extension/atom-auth-spring-boot)。

  - **本次结果 · 通过**　5 个消费侧用例和 23 个既有回归全部通过。公开接口允许匿名读取，合法 JWT 解析出用户 42、租户 7。缺少或过期凭据时，保护方法调用次数没有增加，同一路径携带有效凭据后增加一次。业务规则拒绝读取租户 8，返回 4703。独立上下文的自定义身份服务解析出用户 84、租户 9。此次 HTTP 中认证拒绝返回 HTTP 200，JSON 为 `success=false`、`code=4000`、`message="B.A-40001"`。本机记录为 `k03/run-s1bg4p8v/`。[28 个用例报告](reports/2026-12-09-batch1/k03.xml)

- [x] **T01 · 完善 · 验证启动配置和业务 runner**

  - **改动仓库**　`cubo-starter` 的 launcher；`cubo-starter-examples` 的 launcher 样例。
  - **依赖**　F04。
  - **验收**　分别用默认配置和显式 profile 启动，断言生效的配置值及 runner 调用次数；配置非法时，启动诊断能指出对应属性。参考 [v5 fkh-launcher-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-launcher-spring-boot)、[Atom atom-launcher-spring-boot-sample](../../../atom/gitlab/atom-framework-guide/atom-launcher-spring-boot-sample)。

  - **本次结果 · 通过**　thin 样例的三个独立 JVM 分别验证了默认配置、显式 `t01` 和非法布尔值。前两者绑定的 `enableBanner` 分别为 true 和 false，业务 `ConfigFileWatcherRunner.start()` 各执行一次。非法值在启动期间以退出码 1 结束，诊断给出 `zeka-stack.app.enable-banner` 和输入值 `invalid`。另有 6 个 Bean 覆盖策略用例、4 个 watcher 装配用例全部通过。为编译样例的既有测试，将两个失效引用更新为 `GsonUtils` 和 `jakarta.annotation.Resource`。本机记录为 `t01/run-_6h8ciaa/`。[13 个用例报告](reports/2026-12-09-batch1/t01.xml)

- [x] **T02 · 完善 · 验证 Servlet 请求的实际行为**

  - **改动仓库**　`cubo-starter` 的 rest-servlet、REST 自动配置；`cubo-starter-examples` 的 REST 样例。
  - **依赖**　K01、K03、F04。
  - **验收**　通过真实 HTTP 请求核对成功、参数错误和认证失败的状态与响应体；复跑上传透传、请求体超限返回 413 的回归，保留实际响应样本。参考 [v5 fkh-rest-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-rest-spring-boot)、[Atom atom-rest-spring-boot](../../../atom/gitlab/atom-extension/atom-rest-spring-boot)。

  - **验收记录 · 2026-12-10 通过**　`make t02-servlet OUT="$PWD/target/batch1" VERSION=2027.2.28` 通过 10 个真实 HTTP 用例和 20 个过滤器及装配回归。普通请求、字段错误、未认证的 HTTP 状态均为 200，业务码分别为 2000、4100、4000。缓存上限设为 32B 时，32 字节 JSON 进入业务方法一次，33 字节返回 HTTP 413，调用次数没有增加。256 字节 multipart 文件经容器解析后的长度和 SHA-256 与发送端一致。原始报告为 `t02/run-ar4yj4ye/`，其中 `http-samples.log` 保存实际响应。[30 个用例及 HTTP 样本](reports/2026-12-10-batch1/t02.xml)

- [x] **D01 · 完善 · 验证 MySQL 持久化和租户隔离**

  - **改动仓库**　`cubo-starter` 的 mybatis；`cubo-starter-examples` 的 MyBatis 和租户叶子样例。
  - **依赖**　F04、K03；准备 MySQL 测试实例。
  - **验收**　执行增、改、查、分页，用两个租户的数据验证样例隔离规则；敏感字段读写和全表写保护的已有回归均通过。参考 [v5 fkh-mybatis-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-mybatis-spring-boot)、[Atom atom-mybatis-spring-boot](../../../atom/gitlab/atom-extension/atom-mybatis-spring-boot)。

  - **验收记录 · 2026-12-10 通过**　JDK 17、候选版本 `2027.2.28` 下，`make d01-mysql OUT="$PWD/target/batch1" VERSION=2027.2.28` 通过 21 个用例。4 个在真实 MySQL 8.4.13 上运行，另有 4 个敏感字段读写回归和 13 个全表写保护回归沿用原有测试环境。两租户共用 `tenant.user`，同租户更新 1 行，跨租户按 ID 查询为空、更新 0 行，所属租户读回原值。另一组数据交错插入后，租户 303 的两页分别返回 2 行、1 行，总数为 3；租户 404 的第一页返回 2 行，总数为 2。[21 个用例及分页样本](reports/2026-12-10-batch1/d01.xml)
  - **修复与复现**　修复前的 `d01/run-q4s1m6dd/` 中，4 个 MySQL 用例均因手工创建的 `MyTenantHandler` 缺少 `MyContext` 出错。样例改为注册 Spring 已注入的处理器后，与 T02 并行复跑通过。每次 D01 使用新的 MySQL 容器、匿名数据卷、回环端口和临时库账号；脚本通过数据库账号执行就绪查询，退出时删除容器与卷。完整日志、镜像摘要和 71 个候选制品的校验清单保存在 `d01/run-2a6722xf/`。本次覆盖顺序切换租户的 SQL 行级隔离，并发请求上下文另行评估。

- [ ] **F05 · 完善 · 验证 framework 与 SSM 两种组合器**

  - **改动仓库**　`cubo-starter` 的 cubo-combiner；`cubo-starter-examples` 提供两个消费入口。
  - **依赖**　F04、T02、D01。
  - **验收**　分别导出两个应用的依赖树。基础应用无数据源可启动，SSM 应用完成一次数据库读写；两者都能在未配置 Redis、MQ 和模型密钥时启动。参考 [v5 fkh-enhance-starter](../../../fkh-stack/v5-framework-all/coffee/fkh-enhance-starter)、[Atom atom-template-server](../../../atom/gitlab/atom-template/atom-template-server)。

- [x] **D02 · 新增 · 为消费项目补 Flyway 迁移样板**

  - **改动仓库**　`cubo-starter-examples`，在 Dict 叶子样例放版本化迁移脚本及测试；表结构参照 `cubo-starter` 的字典 SQL。
  - **依赖**　D01；明确样例数据库由消费方迁移。
  - **验收**　在 MySQL 上分别验证空库启动、同版本重启、带历史数据的旧库升级；核对数据保留且不重复。加入错误迁移脚本时验证任务必须失败。参考 [Atom atom-flyway-spring-boot](../../../atom/gitlab/atom-extension/atom-flyway-spring-boot)、[Atom atom-flyway-spring-sample](../../../atom/gitlab/atom-framework-guide/atom-flyway-spring-sample)。
  - **通过 · 2026-12-10**　MySQL 8.4.13 上，空库执行两个小写 `v` 脚本，同库重启没有重复数据。旧库只执行补数脚本，通过 HTTP 读回用户改过的“等待财务确认”和自定义选项“人工复核”。错误迁移使应用退出码为 1，将坏脚本注入工程副本时验收命令退出码为 2。4 个 MySQL 用例及随后复跑的 4 个 H2 用例全部通过。[实测记录](reports/2026-12-10-batch1/d02.md) · [8 个用例的结果](reports/2026-12-10-batch1/d02.xml)

- [x] **D03 · 完善 · 增加可运行的字典业务样例**

  - **改动仓库**　`cubo-starter-examples` 新增 Dict 叶子模块；组件接入问题归 `cubo-starter` 的 Dict 或 REST。
  - **依赖**　D01、D02、T02。
  - **验收**　通过 HTTP 核对单类型及全部字典查询；修改测试数据后，授权刷新能读到新值，匿名管理请求被拒绝；关闭预热时确认启动阶段未触发字典查询。参考 [Atom atom-business-system-spring-boot](../../../atom/gitlab/atom-extension-business/atom-business-system-spring-boot)。
  - **通过 · 2026-12-10**　独立 MySQL 样例实测单类型与全部查询、外部改库后的授权刷新、匿名 401、只读角色 403。关闭预热时启动阶段字典 SELECT 为零；memory 和 none 均在无 Redis 客户端的应用中运行。[D03 实测记录](reports/2026-12-10-batch1/d03.md)

- [x] **T03 · 完善 · 核对 OpenAPI 与真实业务响应**

  - **改动仓库**　`cubo-starter` 的 openapi、rest；`cubo-starter-examples` 提供字典样本；`supports` 的 zeka-stack-api 提供分页样本。
  - **依赖**　T02、D03。
  - **验收**　导出两条接口的 OpenAPI，校验稳定的 operationId、参数、分页和响应包装，用成功与失败响应核对 schema；关闭接口文档后业务请求仍通过。参考 [v5 fkh-doc-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-doc-spring-boot)、[Atom atom-rest-spring-boot-sample](../../../atom/gitlab/atom-framework-guide/atom-rest-spring-boot-sample)。
  - **通过 · 2026-12-10**　项目分页的默认与分组文档均返回一层 `Result` 的定义，记录位于 `data.records`，参数错误返回应用自己的 400 模型。字典查询补齐 Bearer JWT 与空体 401、403。两份文档的参数和模型逐项对照了 7 个实际 HTTP 样本，关闭文档后得到相同业务结果。两个消费工程共 6 个用例通过。[改前与改后 OpenAPI、HTTP 样本及复验命令](reports/2026-12-10-openapi/README.md)

- [ ] **A01 · 新增 · 发布可选的业务 MCP Server starter**

  - **改动仓库**　`cubo-starter` 新增 Server starter、自动配置及 BOM 登记；`cubo-starter-examples` 提供字典工具；`supports` 的 zeka-stack-api 测试配置接入第二个查询。
  - **依赖**　K03、D03、T03；先在 F01 的 BOM 上验证一种传输。
  - **验收**　标准客户端完成握手、工具发现和调用，字典与项目分页结果分别与 HTTP 样本一致；匿名调用受限工具被拒绝，刷新/清空方法不能被发现或调用。样例无需模型密钥，普通 SSM 的依赖树不引入 MCP。参考 [Atom atom-mcp-spring-boot](../../../atom/gitlab/atom-extension/atom-mcp-spring-boot)、[Atom atom-mcp-spring-boot-sample](../../../atom/gitlab/atom-framework-guide/atom-mcp-spring-boot-sample)。

  - **本地实现 · 2026-12-10**　可选 Servlet starter 已实测标准客户端握手、工具发现、身份检查与业务授权；字典 H2 样例和历史项目分页测试配置分别对照了实际 HTTP 数据。普通 SSM 依赖树中没有 MCP 或 Spring AI。T03 契约已归档，正式发布待完成。[源码对照与本地结果](2026-12-10-dict-mcp-source-comparison.md)

- [ ] **F07 · 完善 · 随新制品发布自包含 Skill 和开发期知识**

  - **改动仓库**　`cubo-starter` 的具体 starter 维护 Skill；`supports` 更新 zeka-cli 知识源；`zeka-stack.github.io` 接收生成的站点内容。
  - **依赖**　F01；本批以 A01 的候选制品验收。
  - **验收**　从消费工程按第 9 节命令解包并检查 Skill，以 CLI 和 stdio MCP 查询同一 starter，核对坐标、配置及示例；`make ai-check`、`make zeka-cli-test` 通过。参考 [Atom atom-mcp-spring-boot-sample](../../../atom/gitlab/atom-framework-guide/atom-mcp-spring-boot-sample)。

### 批次 2 · 生产共性、工程回归与模型调用（2 项新增、12 项完善）

先收尾前两批的 F02、F03、T05、A05。消息与追踪按 M01 → G01 推进；缓存 D04 和模型调用 A03 可以独立安排。

- [ ] **F02 · 完善 · 完成并行构建和分发物回归**

  - **改动仓库**　`arco-meta/arco-maven-plugin` 的 assist、规则、Boot 和 container 插件；父级绑定涉及 `arco-meta/arco-builder`。
  - **依赖**　F01；批次 0 已建立并行构建及规则测试入口。
  - **验收**　对两个模块并行构建，检查 assembly 文件归属和时间戳；用一条违规依赖验证规则会报错，再启动选定的 Boot 包与容器分发物，留存构建和启动结果。参考 [v5 fkh-plugin](../../../fkh-stack/v5-framework-all/ability/fkh-plugin)、[Atom atom-container-maven-plugin](../../../atom/gitlab/atom-maven-plugin/atom-container-maven-plugin)。

- [ ] **F03 · 完善 · 完成注解处理及自动装配登记回归**

  - **改动仓库**　`arco-meta/arco-processor` 的 core、sample 和增量编译用例；运行时条件装配在 `cubo-starter` 验证。
  - **依赖**　F01；批次 0 已验证一个 starter 的装配入口。
  - **验收**　对同一多模块样例连续编译两次，检查应登记的配置仍在导入清单且普通业务配置未被登记；禁用该 starter 的功能后，样例上下文能启动。参考 [v5 fkh-starter-processor](../../../fkh-stack/v5-framework-all/ability/fkh-starter-processor)、[Atom atom-processor](../../../atom/gitlab/atom-processor)。

- [ ] **T05 · 完善 · 完成管理端点暴露及生命周期验证**

  - **改动仓库**　`cubo-starter` 的 endpoint 和 launcher；`cubo-starter-examples` 的 endpoint 样例。
  - **依赖**　F04、T01；批次 1 已通过 HTTP 核对公开与受限路径。
  - **验收**　复跑路径清单；启动样例并观察预热结束前后的 readiness，再触发优雅停机，记录接流、摘流和停止的顺序，核对 P0-09 与 P2-04/05 的相关断言。参考 [v5 fkh-endpoint-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-endpoint-spring-boot)、[Atom atom-endpoint-spring-boot](../../../atom/gitlab/atom-extension/atom-endpoint-spring-boot)。

- [ ] **A05 · 完善 · 把契约样本变成离线回归**

  - **改动仓库**　`supports` 的 CLI 与评测样本、`cubo-starter` 的 OpenAPI；`zeka-stack.github.io` 同步消费说明。
  - **依赖**　T03、F07；批次 1 已固定第一份接口契约和响应样本。
  - **验收**　用同一份 API 描述驱动测试客户端调用字典与分页，在离线环境重放成功及错误样本；临时改名一个响应字段，检查能指出差异，恢复后通过。参考 [v5 fkh-doc-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-doc-spring-boot)、[Atom atom-rest-spring-boot-sample](../../../atom/gitlab/atom-framework-guide/atom-rest-spring-boot-sample)。

- [ ] **K02 · 完善 · 补 SPI 与条件装配的消费回归**

  - **改动仓库**　`blen-kernel` 的 spi、autoconfigure；涉及编译期登记时与 `arco-meta/arco-processor` 联验。
  - **依赖**　F03、F04。
  - **验收**　默认实现、业务实现替换、可选依赖不在类路径三种环境分别启动；连续增量编译后用 ServiceLoader 发现预期服务，复跑历史 P1-15 的内置 SPI 用例。参考 [v5 fkh-element-spi](../../../fkh-stack/v5-framework-all/band/fkh-element/fkh-element-spi)、[Atom atom-kernel-autoconfigure](../../../atom/gitlab/atom-kernel/atom-kernel-autoconfigure)。

- [ ] **F06 · 完善 · 让业务和 starter 模板生成可消费工程**

  - **改动仓库**　`blen-kernel` 的 generator、`cubo-starter` 的组件模板、`cubo-starter-examples` 的示例模板。
  - **依赖**　F03、F04、F07；以已验收的 D03 手工样例作对照。
  - **验收**　使用普通业务包名生成 CRUD 并编译；由单 starter 模板生成的组件能登记 BOM、启动消费样例，并从实际依赖 JAR 解出该 starter 的 Skill。参考 [v5 fkh-element-devtools](../../../fkh-stack/v5-framework-all/band/fkh-element/fkh-element-devtools)、[v5 fkh-template-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-template-spring-boot)。

- [ ] **K04 · 完善 · 验证雪花 ID 节点配置与异常恢复**

  - **改动仓库**　`blen-kernel` 的 common、节点配置与跨 JVM 回归。
  - **依赖**　F04；沿用 P0-10 已有的显式节点和正常重启样例。
  - **验收**　两进程不同节点生成的 ID 无重复；再覆盖重复节点配置、重启叠加时钟回拨，按公布的节点分配与恢复策略断言结果，保存跨进程报告。参考 [v5 fkh-id-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-id-spring-boot)、[Atom atom-id-spring-boot](../../../atom/gitlab/atom-extension/atom-id-spring-boot)。

- [ ] **T06 · 完善 · 验证 Reactive 独立启动及身份隔离**

  - **改动仓库**　`cubo-starter` 的 rest-reactive、endpoint-reactive；`cubo-starter-examples` 提供 Reactive 叶子样例。
  - **依赖**　K03、F04。
  - **验收**　仅选择 Reactive 依赖启动，检查依赖树不要求 Servlet 容器；并发发送两个不同身份的请求，断言各自的结果，并校验异常响应和管理端点行为。参考 [v5 fkh-rest-reactive](../../../fkh-stack/v5-framework-all/coffee/fkh-rest-spring-boot/fkh-rest-spring-boot-core/fkh-rest-reactive)、[Atom atom-auth-spring-boot](../../../atom/gitlab/atom-extension/atom-auth-spring-boot)。

- [x] **D04 · 新增 · 为多实例字典接入共享缓存**

  - **改动仓库**　`eiko-orch/eiko-jetcache` 实现 Redis 接入，在选配模块适配 Dict；`cubo-starter-examples` 验证双实例；总仓库按需启用 Eiko 聚合入口。
  - **依赖**　D03；准备隔离 Redis，并为样例明确失效时限和中断策略。
  - **验收**　A 实例更新并刷新后，B 在约定时限内读到新值；断言 TTL 与 Redis 断连时的行为；仅选 memory 模式的应用无需 Redis 也能启动。参考 [v5 fkh-cache-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-cache-spring-boot)、[Atom atom-cache-spring-boot](../../../atom/gitlab/atom-extension/atom-cache-spring-boot)。
  - **通过 · 2026-12-10**　两个独立 JVM 连接同一 MySQL。memory 模式复现 A 已改、B 仍读旧值；共享 Redis 模式下 B 的下一次 HTTP 查询读到提交值。回滚、按类型刷新、真实过期、公共归属、断连回源和恢复后的授权刷新均通过。[D04 实测记录](reports/2026-12-10-batch2/d04.md)

- [x] **M01 · 完善 · 分别回归 Kafka 与 RocketMQ 的消费语义**

  - **改动仓库**　`cubo-starter` 的 messaging 及两个 broker 适配；`cubo-starter-examples` 的 Kafka、RocketMQ 叶子样例。
  - **依赖**　F04；分别准备隔离 broker，复用 P0-11 至 P0-14 的用例。
  - **验收**　只装一个适配时完成真实发送和消费；制造一次消费失败，核对该 broker 配置对应的重投、恢复或死信结果；并发消息的消息键和 traceId 各自对应。参考 [v5 fkh-mq-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-mq-spring-boot)、[Atom atom-mq-spring-boot](../../../atom/gitlab/atom-extension/atom-mq-spring-boot)。
  - **通过 · 2026-12-10**　两个独立消费示例均通过统一模板发送、通过默认类型的监听注解接收。RocketMQ 使用业务 YAML 指定两次重投，Kafka 使用业务原生错误处理器指定两次重试。两边的短暂故障均在第三次处理成功，持续失败消息均在第三次后读回死信，后续正常消息各成功一次。并发消息的 key 和 traceId 逐次核对一致。[M01 实测记录](reports/2026-12-10-batch2/m01.md) · [RocketMQ 输出](reports/2026-12-10-batch2/m01-rocketmq.xml) · [Kafka 输出](reports/2026-12-10-batch2/m01-kafka.xml)

- [ ] **G01 · 完善 · 接通 HTTP、异步执行与 MQ 的追踪上下文**

  - **改动仓库**　`blen-kernel` 的 tracer、common；`cubo-starter` 的 REST、messaging；`cubo-starter-examples` 保存端到端用例。
  - **依赖**　T02、M01；选定标准追踪桥接实现。
  - **验收**　用两个应用和一种 broker 验证入站 HTTP → 出站 HTTP → 消费者可以关联；并发异步调用上下文不串线；移除追踪导出器后应用仍可启动。参考 [Atom atom-rest-spring-boot](../../../atom/gitlab/atom-extension/atom-rest-spring-boot)、[Atom atom-mq-spring-boot](../../../atom/gitlab/atom-extension/atom-mq-spring-boot)。

- [ ] **T04 · 完善 · 校准结构化日志与操作记录**

  - **改动仓库**　`cubo-starter` 的 logsystem、record；`cubo-starter-examples` 的日志样例。
  - **依赖**　F04、G01 的 traceId 字段约定；字段确定后可并行开发。
  - **验收**　解析样例 JSON 日志并按 traceId 关联同一请求；敏感字段不出现在记录中；移除记录存储后，核对处理结果与配置，不能误报保存成功。参考 [v5 fkh-logsystem-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-logsystem-spring-boot)、[Atom atom-logsystem-spring-boot](../../../atom/gitlab/atom-extension/atom-logsystem-spring-boot)。

- [ ] **G06 · 完善 · 暴露可验证的健康和失败指标**

  - **改动仓库**　`cubo-starter` 的 endpoint、messaging；`cubo-starter-examples` 验证指标与探针。
  - **依赖**　T05、M01；关联失败链路时复用 G01。
  - **验收**　对样例分别注入请求失败、消费失败和依赖不可用，读取实际计数变化及探针状态；确认指标标签未使用请求 ID 等无界值，按配置开启或关闭导出。参考 [v5 fkh-metrics-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-metrics-spring-boot)、[Atom atom-endpoint-spring-boot](../../../atom/gitlab/atom-extension/atom-endpoint-spring-boot)。

- [ ] **A03 · 新增 · 接入一种模型提供方并记录调用结果**

  - **改动仓库**　`cubo-starter` 的可选 AI starter 和 BOM；`cubo-starter-examples` 提供离线与真实模型两类样例。
  - **依赖**　F01、明确的推理用例与可联调模型。涉及工具调用的用例可复用 A01。
  - **验收**　离线 stub 覆盖成功、超时和提供方错误，真实模型完成一次调用并核对返回的用量；普通服务的依赖树和启动过程均不加载模型客户端。参考 [Atom atom-ai-spring-boot](../../../atom/gitlab/atom-extension/atom-ai-spring-boot)、[Atom atom-ai-spring-boot-sample](../../../atom/gitlab/atom-framework-guide/atom-ai-spring-boot-sample)。

### 批次 3 · 由实际消费方启动的集成组件（5 项新增、1 项完善）

有附件需求时按 D10 → D11 推进，有通知需求时按 K05 → I04 推进。调度和 HTTP 调用分别由各自消费方启动。

- [ ] **D10 · 新增 · 实现可选的 S3 兼容对象存储接入**

  - **改动仓库**　`cubo-starter` 新增 OSS 适配及 BOM 坐标；`cubo-starter-examples` 增加存储消费样例。
  - **依赖**　复用 F01/F04 的发布与验证入口；业务前置为首个附件消费方和可用测试桶。
  - **验收**　在 S3 兼容端点流式上传、下载、比对内容摘要、删除并确认对象消失；无存储配置的普通 SSM 项目正常启动。参考 [Atom atom-oss-spring-boot](../../../atom/gitlab/atom-extension/atom-oss-spring-boot)。

- [ ] **D11 · 新增 · 交付带业务权限的文件读写入口**

  - **改动仓库**　`cubo-starter` 的文件适配；`cubo-starter-examples` 演示附件归属和授权，实际归属元数据由首个消费项目维护。
  - **依赖**　D10、K03；消费方给出文件大小和访问规则。
  - **验收**　文件所有者可上传下载，其他用户访问被拒绝；用目标大小文件验证流式传输；存储失败时可从业务记录查询明确状态。参考 [Atom atom-file-spring-boot](../../../atom/gitlab/atom-extension/atom-file-spring-boot)、[Atom atom-oss-spring-boot](../../../atom/gitlab/atom-extension/atom-oss-spring-boot)。

- [ ] **G04 · 新增 · 接入一种分布式任务执行器**

  - **改动仓库**　`eiko-orch/eiko-schedule` 实现调度适配；`cubo-starter-examples` 放消费样例；总仓库按需启用 Eiko 聚合入口。
  - **依赖**　复用 F01/F04；需有真实跨实例任务、任务负责人和可联调的调度中心。
  - **验收**　在测试中心观察任务注册、触发、失败重试及实例下线；重复触发同一业务任务，核对落库结果与任务的重复处理约定。参考 [v5 fkh-schedule-spring-boot](../../../fkh-stack/v5-framework-all/coffee/fkh-schedule-spring-boot)、[Atom atom-schedule-spring-boot](../../../atom/gitlab/atom-extension/atom-schedule-spring-boot)。

- [ ] **I01 · 新增 · 封装一种外部 HTTP 调用方式**

  - **改动仓库**　`cubo-starter` 的可选客户端适配；`cubo-starter-examples` 维护调用端与下游样例。
  - **依赖**　T02；首个下游给出超时、允许透传的身份字段及目的端，复核 P0-03 的适用范围。
  - **验收**　用成功、超时、非成功响应分别联验；在下游核对实际收到的上下文字段，仅向约定目的端传递；能按同一调用标识查到两端记录。参考 [v5 fkh-agent-adapter](../../../fkh-stack/v5-framework-all/coffee/fkh-agent/fkh-agent-adapter)、[Atom atom-feign-spring-boot](../../../atom/gitlab/atom-extension/atom-feign-spring-boot)。

- [ ] **K05 · 完善 · 统一通知标识、操作记录与渠道回执的对应关系**

  - **改动仓库**　`blen-kernel` 的 notify 模型及其回归；渠道实现由 I04 的 Cubo 模块维护。
  - **依赖**　无其他功能项阻塞。先与 I04 的首个消费方确认回执样本和状态含义。
  - **验收**　用该渠道的样本回执将一条业务通知关联到消息标识和操作记录，分别断言成功和拒绝状态；检查仅使用内核时的依赖树不含渠道 SDK。参考 [v5 fkh-element-notify](../../../fkh-stack/v5-framework-all/band/fkh-element/fkh-element-notify)、[Atom atom-kernel-notify](../../../atom/gitlab/atom-kernel/atom-kernel-notify)。

- [ ] **I04 · 新增 · 用首个渠道交付通知分发与回执查询**

  - **改动仓库**　`cubo-starter` 的通知入口和选定的渠道适配；`cubo-starter-examples` 保存消费及回执查询样例。
  - **依赖**　K05 的字段约定；消费方从邮件、短信、钉钉、企业微信中选一种并提供测试端点。
  - **验收**　通过实际测试渠道区分已受理、已送达及被拒绝，可按业务标识查询并关联操作记录；应用只安装选定渠道，依赖树中没有其他渠道 SDK。参考 [Atom atom-notice-spring-boot](../../../atom/gitlab/atom-extension/atom-notice-spring-boot)、[Atom atom-notice-spring-boot-sample](../../../atom/gitlab/atom-framework-guide/atom-notice-spring-boot-sample)。
