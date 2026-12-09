# v5、Zeka Stack、Atom 目录对照

记录日期：2026-12-09。

三套代码的关系：

- `v5-framework-all` 是公司旧框架的本地聚合目录。
- `zeka.stack` 是它的简化版：构建层和内核迁过来了，starter 只留了底座，中间件和业务仓库大多还是空的。
- Atom GitLab 组是 `zeka.stack` 换了坐标和仓库边界之后继续长出来的框架，不是逐文件同步的分叉。
- Atom GitHub 组织是另外的产品，不并进框架仓库。

本地路径：

| 项目 | 路径 |
|---|---|
| v5 | `/Users/dong4j/Developer/0.Worker/opensource/fkh-stack/v5-framework-all/` |
| Zeka Stack | `/Users/dong4j/Developer/0.Worker/opensource/zeka.stack/` |
| Atom | `/Users/dong4j/Developer/0.Worker/opensource/atom/` |

Java 文件数按当时工作区统计，已排除 `target`。空仓库表示目录在，但没有 Java 源文件。

## 1. v5-framework-all

根 POM 只聚合 `ability`、`band`、`coffee`。`bin/` 是批量 clone、编译、发布脚本。

```text
v5-framework-all/
├── ability/          构建与依赖管理层
├── band/             内核
├── coffee/           starter
└── bin/              批量脚本
```

### ability

对应后来的 `arco-meta`。

```text
ability/
├── fkh-supreme
├── fkh-framework-build/
│   ├── fkh-company-dependencies-parent
│   ├── fkh-company-dependencies
│   ├── fkh-company-build
│   ├── fkh-company-parent
│   ├── fkh-starter-parent
│   ├── fkh-distribution-parent
│   └── fkh-doc-distribution-parent
├── fkh-plugin/                 131 个 Java 文件
│   ├── fkh-assist-maven-plugin
│   ├── fkh-boot-loader
│   ├── fkh-boot-maven-plugin
│   ├── fkh-checkstyle-plugin-rule
│   ├── fkh-enforcer-plugin-rule
│   ├── fkh-makeself-maven-plugin
│   ├── fkh-plugin-common
│   ├── fkh-pmd-plugin-rule
│   ├── fkh-publish-maven-plugin
│   └── fkh-script-maven-plugin
└── fkh-starter-processor/      19 个 Java 文件
    ├── fkh-starter-processor-annotation
    ├── fkh-starter-processor-core
    └── fkh-starter-processor-sample
```

### band

对应后来的 `blen-kernel`。追踪模块在 v5 里就是空的。

```text
band/fkh-element/
├── fkh-element-autoconfigure     4
├── fkh-element-basic           151
├── fkh-element-bridge           23   给 v4 做安全桥接
├── fkh-element-common           69
├── fkh-element-core            123
├── fkh-element-dependencies      0
├── fkh-element-devtools          7
├── fkh-element-notify            7
├── fkh-element-spi              42
├── fkh-element-test             39
├── fkh-element-tracer            0
├── fkh-element-validation       34
├── fkh-element-web               8
└── fkh-sentinel-extend           5   Sentinel 规则写入 Nacos
```

### coffee

基于 Spring Boot 自动装配的 starter。下面是顶层模块和 Java 文件数。

```text
coffee/
├── fkh-agent                         146   业务中台适配，Feign / RestTemplate
├── fkh-mybatis-spring-boot            82
├── fkh-mongo-spring-boot              77
├── fkh-logsystem-spring-boot          70
├── fkh-rest-spring-boot               59
├── fkh-mq-spring-boot                 54   Kafka、RocketMQ
├── fkh-doc-spring-boot                53   Knife4j、Swagger、Dubbo、agent 文档
├── fkh-pay-spring-boot                50
├── fkh-es-spring-boot                 45
├── fkh-websocket-spring-boot          39
├── fkh-cache-spring-boot              39
├── fkh-id-spring-boot                 36   含数据库发号
├── fkh-feign                          36   已被 fkh-agent 替换
├── fkh-mqtt-spring-boot               35
├── fkh-launcher-spring-boot           35
├── fkh-sms-spring-boot                30   阿里云、腾讯云、亿美
├── fkh-captcha-spring-boot            28   图形验证码、短信验证码
├── fkh-openness-spring-boot           24
├── fkh-cloud-spring-boot              21   Nacos、Seata、Sentinel
├── fkh-dubbo-spring-boot              20
├── fkh-security-spring-boot           19
├── fkh-endpoint-spring-boot           16
├── fkh-schedule-spring-boot           15
├── fkh-dingtalk-spring-boot           15
├── fkh-idempotent-spring-boot         10
├── fkh-email-spring-boot              10
├── fkh-zookeeper-spring-boot           8
├── fkh-ip2region-spring-boot           7
├── fkh-template-spring-boot            6   组件开发模板
├── fkh-metrics-spring-boot             6   Hippo4j、Moss、SkyWalking
├── fkh-retry-spring-boot               5
├── fkh-enhance-starter                 3   聚合 starter
├── fkh-transaction-spring-boot         1   Seata 封装
├── fkh-qrcode-spring-boot              1
├── fkh-eventbus-spring-boot            1
├── fkh-boot-dependencies               1
└── fkh-boot-dependencies-v4            1   只服务 v4
```

## 2. zeka.stack

根 POM 聚合 `arco-meta`、`blen-kernel`、`cubo-starter`。`cubo-starter-examples`、`domi-suite`、`eiko-orch`、`felo-space` 在根 POM 里被注释掉。IDEA 插件已移出本仓库，本机在 `/Users/dong4j/Developer/0.Worker/opensource/idea/zeka-idea-plugin`。

```text
zeka.stack/
├── arco-meta/
│   ├── arco-supreme
│   ├── arco-builder
│   ├── arco-maven-plugin
│   └── arco-processor
├── blen-kernel/
├── cubo-starter/
├── cubo-starter-examples/
├── domi-suite/          仓库在，Java 为 0
├── eiko-orch/           仓库在，Java 为 0
├── felo-space/          仓库在，Java 为 0
├── supports/
├── docs/
└── zeka-stack.github.io/
```

### 内核与 starter

`blen-kernel` 比 v5 的 element 更大，并新增了认证和代码生成。追踪模块仍是空的。

```text
blen-kernel/
├── blen-kernel-common          357
├── blen-kernel-generator        55
├── blen-kernel-spi              43
├── blen-kernel-test             42
├── blen-kernel-validation       34
├── blen-kernel-auth             24
├── blen-kernel-web              13
├── blen-kernel-autoconfigure    10
├── blen-kernel-notify            7
├── blen-kernel-extend            5
├── blen-kernel-dependencies      0
└── blen-kernel-tracer            0
```

`cubo-starter` 只留下底座。MyBatis、REST 比 v5 更厚，字典是 v5 没有的独立 starter。聚合 starter 还是空模块。

```text
cubo-starter/
├── cubo-mybatis-spring-boot      106
├── cubo-rest-spring-boot          81
├── cubo-logsystem-spring-boot     58
├── cubo-messaging-spring-boot     52
├── cubo-dict-spring-boot          39
├── cubo-launcher-spring-boot      37
├── cubo-endpoint-spring-boot      20
├── cubo-openapi-spring-boot        7
├── cubo-spring-boot-templates      6
├── cubo-boot-dependencies          0
└── cubo-combiner-spring-boot       0
```

`cubo-starter-examples` 只有 7 个技术样例：endpoint、launcher、logsystem、messaging、mybatis、openapi、rest。

这些仓库存在，但没有 Java 源文件：

```text
eiko-orch/     eiko-apm、eiko-jetcache、eiko-nacos、eiko-schedule、eiko-sentinel
domi-suite/    domi-auth、domi-channel、domi-gateway、domi-gateway-lite、
               domi-logcat、domi-uid、domi-ums
felo-space/    felo-mall、felo-pay
```

构建插件侧保留了 v5 的 assist、boot-loader、boot 插件、checkstyle、enforcer、makeself、script、publish、pmd。注解处理器仍拆成 annotation、core、sample。

## 3. Atom

本地按来源分了目录。`atom-data-platform` 当时在 `atom/` 根目录，不在 `gitlab/` 里。

```text
atom/
├── gitlab/                 GitLab 组 atom-framework，19 个仓库
├── github/                 GitHub 组织 Midnight-Injection，14 个仓库
└── atom-data-platform/     GitLab 个人命名空间 yangjiyu
```

### gitlab：框架分叉

主链路：

```text
atom-supreme
  → atom-framework-builder
  → atom-maven-plugin / atom-processor
  → atom-kernel
  → atom-extension
  → atom-extension-business
  → atom-framework-guide
```

`atom-fremawork`（仓库名就是这个拼写）用子模块把 supreme、processor、maven-plugin、builder、kernel、extension、extension-business、guide 串成总仓库。

```text
atom/gitlab/
├── atom-supreme                  顶层构建父 POM
├── atom-framework-builder        依赖管理与打包基线
├── atom-maven-plugin             构建插件；去掉 boot-loader / makeself，加入 Spring Brick 打包和 BUILD 许可门
├── atom-processor                编译期注解处理，收成一个工程
├── atom-kernel                   内核 + 商业许可客户端
├── atom-extension                通用 starter，约 40 个
├── atom-extension-business       业务 starter
├── atom-framework-guide          16 个可运行示例
├── atom-webui-kernel             @atom/webui-element
├── atom-webui-extension          system、workflow、dynamic-form、ai
├── atom-webui-template           Vue 3 工作空间模板
├── atom-template                 业务系统起始模板（登录、权限、Flyway、Docker、K3s）
├── atom-auth-center              独立认证中心，后端 + Vue + Docker Compose
├── atom-license-service          独立商业授权服务
├── atom-appui                    Android / Jetpack Compose 移动端框架
├── proto-skills                  高保真原型技能
├── atom-skills                   GitLab 空模板
└── easy_quotation-deletion_scheduled-14
                                  待删除的 Electron 模板
```

`atom-kernel` 相对 `blen-kernel`：去掉独立的 spi、extend、tracer 模块名，增加 `atom-kernel-core`，并把 `atom-license-core`、`atom-license-client`、`atom-license-bootstrap`、`atom-license-products` 放进内核。

`atom-extension` 顶层模块：

```text
atom-ai、atom-auth、atom-boot-dependencies、atom-cache、atom-camera、
atom-camera-watermark、atom-captcha、atom-cloud、atom-docking、
atom-dynamic-datasource、atom-endpoint、atom-enhance-starter、
atom-excel、atom-excel-engine、atom-feign、atom-file、atom-flyway、
atom-id、atom-ip2region、atom-launcher、atom-license、atom-logsystem、
atom-mail、atom-mcp、atom-mq、atom-mybatis、atom-notice、atom-oss、
atom-protocol、atom-qrcode、atom-rest、atom-retry、atom-schedule、
atom-script、atom-security、atom-sms、atom-state、atom-stream、
atom-websocket、atom-wxwork
```

`atom-extension-business`：

```text
atom-business-system、atom-business-order、atom-business-workflow、
atom-business-sdk、atom-business-boot-dependencies、
atom-business-dynamic-form、atom-business-form、atom-business-liteflow、
atom-business-ai、atom-business-ai-chat
```

v5 的 Nacos、JetCache、调度在 Atom 里收进了 `atom-cloud`、`atom-cache`、`atom-schedule`，不再单独放一套中间件仓库。

### github：产品，不并进框架

| 仓库 | 作用 |
|---|---|
| `nexus` | 企业内部协同平台。认证中心、研发过程（原型、PRD、技术文档、交付任务、测试用例）、ReAct/ACP Agent、AI 猎聘。Vue 3 前端 |
| `atom-forge` | 知能工坊：技能市场和知识查询。一个 Atom Java 后端、一个 Vue 3 前端 |
| `atom-skills-center` | 更早的技能/MCP 市场：上传 zip、解析 SKILL.md、安装到本机、SSH 分发。和 Forge 的技能市场重叠 |
| `ai-market-analysis-atom` | 用 Atom 重写的 AI 股票研究站。Java 管登录、自选、提醒、聊天和研究任务；Python sidecar 只采集行情 |
| `MI_Quantify` | 个人桌面股票研究台。Tauri 2 + Vue 3 + Python sidecar，覆盖 A 股、港股、美股，不做自动下单 |
| `easy-agent-pilot` | 本地开发用的 AI Agent 桌面工作台 |
| `knowledge_sidcar` | 本机知识库，索引进程后用 MCP 把检索暴露给模型 |
| `opendocs` | AI 协助写文档的桌面软件。Tauri + Vue + CodeMirror，说明还停在模板文案 |
| `ai-audio-novel` | 有声小说桌面端，旁边带 CosyVoice |
| `jiyu-music` | 极域音乐，桌面播放器 |
| `easy_gamebox` | 游戏管理桌面端。README 仍是 Tauri 模板，代码里已有登录和设置 |
| `vika-mcp` | 维格表本地 MCP 服务 |
| `atom-page` | Atom 团队的 VuePress 2 静态官网 |
| `art-design-pro` | 上游后台模板的 fork，用来做管理端视觉底子 |

## 4. 对照结论

### v5 已经进 Zeka 的部分

| v5 | Zeka | 变化 |
|---|---|---|
| `fkh-supreme`、`fkh-framework-build` | `arco-supreme`、`arco-builder` | 构建基线还在 |
| `fkh-plugin` | `arco-maven-plugin` | 插件名单基本保留 |
| `fkh-starter-processor` | `arco-processor` | 仍是 annotation / core / sample |
| `fkh-element` | `blen-kernel` | 内核变厚；丢掉 v4 桥接；追踪仍空 |
| launcher、logsystem、rest、mybatis、mq、endpoint | `cubo-*` 同名能力 | MyBatis、REST 比 v5 更厚 |
| `fkh-doc` 里的 Knife4j / Swagger | `cubo-openapi` | 只迁了这一小段，7 个 Java 文件 |
| `fkh-boot-dependencies` | `cubo-boot-dependencies` | 模块在，当前没有 Java |
| `fkh-enhance-starter` | `cubo-combiner` | 模块在，当前没有 Java |
| 缓存、Nacos、调度、Sentinel、指标 | `eiko-*` | 只建了仓库，没有源码 |
| 支付、认证、网关、用户中心 | `felo-pay`、`domi-*` | 只建了仓库，没有源码 |

有意没跟过来的：`fkh-element-bridge`、`fkh-boot-dependencies-v4`。

### v5 有代码、Zeka 还没有的 starter

优先迁这些，按当时的代码量：

| 组件 | Java 文件 | 落到哪里 |
|---|---:|---|
| `fkh-agent` | 146 | 新的业务适配层。v5 已用它替换 `fkh-feign` |
| `fkh-mongo` | 77 | 需要 Mongo 时再迁 |
| `fkh-doc` 其余部分 | 53 | 补 `cubo-openapi` 没覆盖的协议 |
| `fkh-pay` | 50 | `felo-pay`，不要塞进 `cubo` |
| `fkh-es` | 45 | 通用检索 starter |
| `fkh-cache` | 39 | `eiko-jetcache`。实现参考 Atom，不回搬 v5 |
| `fkh-websocket` | 39 | `cubo` |
| `fkh-mqtt` | 35 | 和消息一起评估 |
| `fkh-sms` | 30 | 通用通道值得迁，厂商实现保持可选 |
| `fkh-captcha` | 28 | `cubo` |
| `fkh-openness` | 24 | 开放接口 |
| `fkh-cloud` | 21 | Nacos、Sentinel 归 `eiko` |
| `fkh-dubbo` | 20 | 只有还要 RPC 时再迁 |
| `fkh-security` | 19 | 先和 `blen-kernel-auth` 对齐，避免两套安全 |
| `fkh-schedule` | 15 | `eiko-schedule` |
| `fkh-dingtalk` | 15 | 通知通道 |
| `fkh-idempotent` | 10 | `cubo`，体积小 |
| `fkh-email` | 10 | `cubo` |

不必原样搬：`fkh-retry`、`fkh-metrics`、`fkh-ip2region`、`fkh-zookeeper`、`fkh-transaction`、`fkh-qrcode`、`fkh-eventbus`、`fkh-template`、`fkh-feign`。分布式 ID 只在还需要数据库发号时补，内核里已经有雪花 ID。

### Atom 相对 Zeka 多出来、值得做回框架的

这些和现在的 AI Native 方向一致，而且 Atom 已经重写过，迁的时候以 Atom 为准，v5 只用来对名单。

1. **AI 与 MCP。** `atom-ai-spring-boot` 基于 Spring AI 1.1，走 ChatClient，带多模型和 ReAct。`atom-mcp-spring-boot` 接 MCP client/server。Zeka 没有这一层。
2. **认证 starter。** `atom-auth-spring-boot` 覆盖 Servlet 和 Reactive，有用户上下文、租户和 Sa-Token。`domi-auth` 仍是空仓库。
3. **技术 starter 缺口：** 缓存、统一消息、文件和 S3 兼容 OSS、Excel 导入导出、OpenFeign 透传、动态数据源、Flyway、WebSocket、状态机、企业微信/钉钉通知。已有的 launcher、REST、MyBatis、日志、端点不要推倒。
4. **业务 starter 单独成层，不要塞进 `cubo-starter`。** 对标 `atom-extension-business`：系统管理、工作流、动态表单、AI 对话。工单和 LiteFlow 可以后放。`atom-template` 适合做这条业务层的起始工程。
5. **示例补回归。** `atom-framework-guide` 有 16 个可运行样例。Zeka 的 examples 还停在早期 7 个技术样例。

### 不要搬进 zeka.stack 的

- **商业许可。** `atom-license-*` 和独立的 `atom-license-service`。许可无效就拒绝新业务，还带生产保管目录。
- **Maven 插件里的 BUILD 许可门和 Spring Brick 打包。** 绑在这套授权上。Zeka 现有的 boot-loader 和 makeself 不必为了对齐而删掉。
- **厂商对接。** 海康摄像头、dddsway 水印相机，以及短信里的亿美、RTD 等具体厂商实现。
- **已经是部署产品的仓库。** `atom-auth-center` 依赖框架，不是框架模块。
- **前端组件库和移动端。** `@atom/webui-*` 与 `atom-appui` 是另一条产品线。Zeka 现有 webui 只是栈的说明页。
- **GitHub 上的全部产品仓库。** 见上一节。
- **`atom-skills`、`proto-skills`、`easy_quotation-deletion_scheduled-14`。** 空模板、原型技能、待删除的 Electron 模板。

### v5 有、Atom 通用 starter 里没有的缺口

只存在于 v5、Zeka 还没有的，主要是：`fkh-agent`、Dubbo、Elasticsearch、Mongo、MQTT、支付、开放接口、幂等、钉钉，以及文档组件里除 Knife4j 以外的部分。缓存、验证码、云、消息、调度、安全、短信、WebSocket、邮件这些，Atom 已经有更新的实现，不要再把 v5 的旧代码搬回来。
