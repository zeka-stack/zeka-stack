# 字典和业务 MCP：三份源码对照与修改建议

**建议先修字典改完仍可能显示旧名称的问题，再把已有的字典查询接成业务 MCP 工具。** 字典表、查询接口、缓存实现和开发期 MCP 都可以继续用。源码对照时的 Zeka 总仓库基线为 `c452c25`。

## 三家已经做了什么

| 能力 | v5 | Atom | Zeka |
|---|---|---|---|
| 固定枚举和可编辑字典 | `SerializeEnum` 提供值和说明；在这份 v5 框架源码中未找到独立的数据库字典组件 | business-system 管字典类型、字典值、层级和缓存 | 固定枚举已有同类接口；`cubo-dict` 已有两张表、管理接口、按类型或全部查询、预热和刷新 |
| Excel 显示字典名称 | 未找到对应的字典转换器 | `ExcelDictValueConverter` 导出时用字典记录 ID 找名称，导入时按名称找 ID，可按字段类型返回数字或字符串 | `DictionaryOption` 已提供业务编码和名称；在现有 Java 模块中未找到能直接挂接的 Excel 字典转换器 |
| 业务 MCP | 未找到对应的 Java 服务端组件 | 有独立服务端 starter，支持显式登记业务方法；另有客户端模块 | `zeka-cli` 已通过 stdio 提供 starter 文档、示例和源码搜索等开发工具。业务应用里的 Java 查询服务还缺发布入口 |

源码入口见 [v5 固定枚举](../../../fkh-stack/v5-framework-all/band/fkh-element/fkh-element-basic/src/main/java/com/fkhwl/starter/common/enums/SerializeEnum.java)、[Zeka 固定枚举](../../blen-kernel/blen-kernel-common/src/main/java/dev/dong4j/zeka/kernel/common/enums/SerializeEnum.java)、[Zeka 字典查询](../../cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-core/src/main/java/dev/dong4j/zeka/starter/dict/controller/DictionaryController.java) 和 [开发期 MCP 工具清单](../../supports/zeka-cli/internal/server/server.go)。

## 第一项 · 完善字典写入和刷新

**业务上能看见的问题是，管理员改了名称，已经打开过的下拉框下次查询仍可能拿到旧名称。** Zeka 的管理接口调用 `DictionaryValueServiceImpl.edit()` 直接更新数据库；下拉查询走 `DictionaryServiceImpl.getDictionaryValues()`，先读内存缓存。类型管理和按 ID 批量删除也各有自己的写入入口。相比之下，Atom 的字典值服务明确维护所属类型的缓存。它的编辑方法先读列表更新缓存，再更新数据库，这个先后顺序也要调整。[Zeka 管理写入](../../cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-core/src/main/java/dev/dong4j/zeka/starter/dict/service/impl/DictionaryValueServiceImpl.java) · [Zeka 缓存读取](../../cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-core/src/main/java/dev/dong4j/zeka/starter/dict/service/impl/DictionaryServiceImpl.java) · [Atom 写入与缓存](../../../atom/gitlab/atom-extension-business/atom-business-system-spring-boot/atom-business-system-spring-boot-core/src/main/java/io/github/atom/extend/business/system/module/dictionary/service/impl/AuthDictDataServiceImpl.java)

另有一处独立问题。Zeka 的 `refreshCache()` 已清缓存并重新加载，随后发布 `REFRESH`。监听器收到这个事件又调用同一个 `refreshCache()`，会继续发布同类事件。[刷新方法](../../cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-core/src/main/java/dev/dong4j/zeka/starter/dict/service/impl/DictionaryServiceImpl.java) · [事件监听器](../../cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-core/src/main/java/dev/dong4j/zeka/starter/dict/event/DictionaryEventListener.java)

| 拟改文件（均在 cubo-dict） | 具体改法 | 改好后看什么 |
|---|---|---|
| `DictionaryTypeServiceImpl.java`、`DictionaryValueServiceImpl.java`、`DictionaryServiceImpl.java`；核对两个管理 Controller 的批量删除入口 | 保留现有接口、返回值和按 ID 操作的语义。把各条写入路径接到同一套缓存失效逻辑，数据库事务提交后清掉受影响类型的缓存。批量删除先取所属类型；如果允许更换所属类型，旧、新类型都处理 | 修改名称后，再查下拉框就能看到新名称；删除的值也会消失 |
| `DictionaryServiceImpl.java`、`DictionaryEventListener.java` | 手动刷新由服务完成一次，保留对外刷新通知，监听器消费通知时不再重新发起同一操作 | 点一次刷新，只重新加载一次 |

## 第二项 · 新增业务 MCP 发布入口

**第一个工具只做一件事：给它字典类型，返回现有 HTTP 接口使用的选项列表。** Atom 有两种现成写法。一种查找明确标注的 Controller 方法并生成工具描述；另一种在样例里直接把指定的业务 Bean 登记成工具。Zeka 首版建议借第二种，发布范围清楚，已有的字典服务可以直接复用。[Atom 方法登记](../../../atom/gitlab/atom-extension/atom-mcp-spring-boot/atom-mcp-spring-boot-core/atom-mcp-server-spring-boot-core/src/main/java/io/github/atom/extend/mcp/server/tools/AtomControllerToolProvider.java) · [Atom 样例的显式注册](../../../atom/gitlab/atom-framework-guide/atom-mcp-spring-boot-sample/atom-mcp-server-spring-boot-sample/src/main/java/io/github/atom/sample/mcp/server/config/McpServerAutoConfiguration.java)

| 拟改位置 | 具体改法 |
|---|---|
| `cubo-starter/pom.xml`、`cubo-boot-dependencies/pom.xml`、新增 `cubo-mcp-spring-boot/` | 增加可选的 Servlet MCP Server starter 和自动配置，接受业务方显式登记的工具。Atom 使用 Spring AI 的 WebMVC 服务端；落地前核对它与 Zeka 的 JDK 17、Boot 3.5.4 的依赖兼容性。普通 SSM 应用保持现有依赖 |
| `cubo-starter-examples` 的字典叶子样例，拟新增 `DictionaryQueryTool.java` | 调用现有 `DictionaryService.getDictionaryOptions(typeCode)`，沿用 `DictionaryOption` 的值和名称。只登记查询，刷新、清空和修改接口继续由管理端使用 |
| MCP 自动配置、消费应用的访问策略 | 借 Atom 可替换的身份策略，接入 Zeka 已有的身份服务。工具直接调用业务服务，受限查询需要在 MCP 入口执行与 HTTP 一致的身份和业务权限判断。随后用 `supports/zeka-stack-api` 的项目分页作为第二个调用方，确认 starter 能脱离字典使用 |

相关代码见 [Atom 服务端依赖](../../../atom/gitlab/atom-extension/atom-mcp-spring-boot/atom-mcp-spring-boot-core/atom-mcp-server-spring-boot-core/pom.xml)、[Atom 身份策略装配](../../../atom/gitlab/atom-extension/atom-mcp-spring-boot/atom-mcp-spring-boot-autoconfigure/src/main/java/io/github/atom/extend/mcp/autoconfigure/AtomMcpServerAuthAutoConfiguration.java)、[Zeka 身份接口](../../cubo-starter/cubo-rest-spring-boot/cubo-rest-spring-boot-core/cubo-rest-servlet/src/main/java/dev/dong4j/zeka/starter/rest/support/CurrentUserService.java) 和 [项目分页消费入口](../../supports/zeka-stack-api/src/main/java/dev/dong4j/zeka/stack/api/project/controller/ProjectController.java)。

## 暂缓 · Excel 字典转换

Atom 的导出和导入围绕数据库 ID；Zeka 传给业务方的是 `DictionaryValue.code` 和 `name`。直接照搬会把数据库主键带进业务文件。等有真实报表需要导入或导出，再在 Excel 消费模块增加转换器，以「字典类型 + 业务编码」换名称，反向导入遇到同名或找不到的名称时提示具体单元格。字典组件继续只负责提供选项。[Atom Excel 转换器](../../../atom/gitlab/atom-extension-business/atom-business-system-spring-boot/atom-business-system-spring-boot-core/src/main/java/io/github/atom/extend/business/system/excel/converter/ExcelDictValueConverter.java) · [Zeka 选项转换](../../cubo-starter/cubo-dict-spring-boot/cubo-dict-spring-boot-core/src/main/java/dev/dong4j/zeka/starter/dict/service/impl/DictionaryServiceImpl.java)

## 本地实施结果

字典管理端提交写事务后清理受影响类型，移组时同时处理旧、新类型；回滚保留先前结果。手动刷新只加载一次并保留对外通知。独立字典消费应用也修正了原先服务被处理器与自动配置重复登记的问题。

可选制品 `dev.dong4j:cubo-mcp-server-spring-boot-starter:2027.2.28` 使用 Spring AI 1.1.0 登记工具、MCP Java SDK 0.16.0 处理无会话 HTTP。协议直接由 Servlet 写出，业务查询结果按原有 REST 的 `data` 约定序列化。JDK 17 和 Boot 3.5.4 下，标准 MCP 客户端取到的字典选项及项目分页与各自 HTTP 接口的数据一致。普通 SSM 消费工程的依赖树未引入 MCP 和 Spring AI。项目分页接入只在 `mcp-consumer` Maven 测试配置中启用。其定向验收跳过历史应用的存量 PMD 与 Checkstyle 检查。

[字典样例与启动方式](../../cubo-starter-examples/cubo-dict-spring-boot-sample/README.md) · [项目分页消费验证](../../supports/zeka-stack-api/src/mcp-test/java/example/project/ProjectMcpQueryTest.java) · [本地验收报告](reports/2026-12-10-batch1/dict-mcp.xml)
