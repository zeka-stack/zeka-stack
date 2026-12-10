# T03 项目分页与字典查询的 OpenAPI 验收

2026-12-10，在 Zeka Stack `2027.2.28` 的两个 Servlet 消费工程启动 HTTP 服务，对照了默认文档、`business` 分组文档和 7 个实际请求。项目分页原先把分页对象写在响应顶层，客户端按文档读取 `records` 会取不到项目。字典查询的成功结构原本正确，但缺少认证方式和权限失败说明。

| 查询 | 改前默认 / 分组 | 改后默认 / 分组 | 实际 HTTP |
| --- | --- | --- | --- |
| `GET /projects/page` · `pages` | [默认](before/project-default.json) / [分组](before/project-business.json) | [默认](after/project-default.json) / [分组](after/project-business.json) | 第 2 页返回 `data.records[0].name = "Alpha"`，共 2 条，每页 1 条。第 9 页返回空数组。传 `page=bad` 返回 400 和应用自己的 `FeedbackResponse`。 |
| `GET /dicts/options/{typeCode}` · `getDictionaryOptions` | [默认](before/dictionary-default.json) / [分组](before/dictionary-business.json) | [默认](after/dictionary-default.json) / [分组](after/dictionary-business.json) | 持读权限查 `order_status`，依次返回 `pending / 待付款`、`paid / 已付款`。未知编码返回空数组。匿名请求返回 401，已登录但无读权限返回 403，两者响应体均为 0 字节。 |

[7 个请求的路径、身份、状态码与完整响应体](http.json)。文件中的 `bodyBytes: 0` 表示服务器没有写入响应体。文档快照保留了导出时的本机随机端口。

## 修改与核对结果

- **项目分页**　OpenAPI starter 根据消费方实际启用的 Servlet 响应包装，把自动推断的成功响应描述为一层 `Result`。分页字段在 `data` 下，`records.items` 指向本接口的项目 DTO，`maxLimit` 可为 `null`。`type` 属于外层结果。历史应用在自己的分页接口声明 400 的错误模型。
- **字典查询**　修复前后，展开引用后的 200 响应定义完全一致。示例在自己的字典读取接口声明 HTTP Bearer JWT，以及没有响应体的 401 和 403。
- **两份文档**　两个应用的 `/v3/api-docs`、`/v3/api-docs/business` 均返回 200。分组分别匹配 `/projects/**` 和 `/dicts/**`。逐个解析目标操作及引用模型后，两份文档的 operationId、参数和响应定义一致。每个样本的实际字段、必填项、类型及数组元素与修复后的定义相符。
- **关闭文档**　同时设置 `springdoc.api-docs.enabled=false` 和 `zeka-stack.openapi.enabled=false` 后，7 个业务请求的状态码和响应体与开启时相同。两个文档入口都停止输出 OpenAPI。访问已关闭的入口时，项目应用返回 HTTP 500，字典示例返回 HTTP 200、业务码 4101，这是各自对不存在路径的处理结果。

## 复验

环境为 Temurin 17.0.17、Spring Boot 3.5.4、Springdoc 2.7.0、H2。项目使用历史应用的 Controller、Service、Mapper、响应包装和异常处理器，通过 `mcp-consumer` 测试配置启动。字典使用独立示例和临时签发的 JWT。归档文档为 OpenAPI 3.0.1，项目分页另用 OpenAPI 3.1.0 复核过两份文档和 3 个请求。

在总仓库根目录运行以下命令。Maven 本地仓库需已有本工程的 `2027.2.28` 依赖。两个消费工程各自在 `target/openapi/` 导出 `default.json` 和 `business.json`。

```bash
export JAVA_HOME="$(asdf where java)"
export PATH="$JAVA_HOME/bin:$PATH"

./mvnw -f cubo-starter/cubo-openapi-spring-boot/cubo-openapi-spring-boot-autoconfigure/pom.xml \
  -Dmaven.test.skip=true clean install

./mvnw -f supports/zeka-stack-api/pom.xml -Pmcp-consumer \
  -Dpmd.skip=true -Dcheckstyle.skip=true -Dmaven.test.skip=false \
  -DskipTests=false -Dmaven.test.failure.ignore=false -Dtest=ProjectMcpQueryTest clean test

./mvnw -f cubo-starter-examples/cubo-dict-spring-boot-sample/pom.xml \
  -Dmaven.test.skip=false -DskipTests=false -Dmaven.test.failure.ignore=false \
  -Dtest=DictionaryMcpQueryTest clean test
```

框架模块构建成功。项目 2 个用例、字典 4 个用例均通过，失败、错误和跳过数均为 0。历史应用沿用其定向验收配置，跳过 PMD 和 Checkstyle。此次验证使用本地 Maven 测试仓库，关闭了 JaCoCo。
