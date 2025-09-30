# ImagineCreator 改进执行计划（自 2025-09-22 起）

本文档描述两周内的可执行改进计划、验收标准（DoD）、涉及文件与命令，并给出优先级排序与回滚策略。计划将按里程碑分阶段推进，先保障可运行与CI稳定，再逐步引入可观测性与架构演进。

## 概览与优先级

- P0 稳定可运行：依赖补齐、生成模块接线、版本一致性、测试修复、健康检查路径统一。
- P1 可观测性：结构化日志、完善健康检查、基础指标暴露。
- P2 架构演进：事件驱动、版本治理、DTO校验强化。
- P3 治理与性能：CQRS试点、热点缓存、Swagger 示例与错误码完善。

---

## 里程碑 M0（2–3 天）— 可运行与 CI 绿色

目标：本地与CI均可一键启动/测试/构建；图像生成模块能调用到 Provider；容器健康检查路径正确；Node 版本对齐。

工作项（按执行顺序）：
1) 依赖补齐（根包）
   - 新增依赖：`@nestjs/terminus`、`openai`、`undici`、`google-auth-library`。
   - 命令：`npm install @nestjs/terminus openai undici google-auth-library --save`。

2) 生成模块接线
   - 文件：`backend/src/modules/generation/generation.module.ts`
     - 注册 `TypeOrmModule.forFeature([GeneratedImage, GenerationTask])`。
     - 注册 `GenerationController`、`GenerationService`。
     - 以 `useFactory` 方式注册 `OpenAIProvider`。
   - 文件：`backend/src/modules/generation/services/generation.service.ts`
     - 修正实体导入路径：`content/generated-image.entity`。
     - 将 `openAIProvider.generateImage(...)` 改为 `openAIProvider.generate(...)`，解析 `size` 为 `width/height`。

3) 测试系统对齐
   - 文件：`backend/jest.config.json` — 更正 `moduleNameMapper` 键名（由 `moduleNameMapping` 修复）。
   - 版本兼容：若需，后续再统一 Jest/ts-jest 主版本（当前先保证能跑）。

4) 容器与健康检查
   - 文件：`infrastructure/docker/Dockerfile`
     - 基镜像升级：`node:22-alpine`。
     - 安装命令改为 `npm ci`（去除 yarn 语义参数）。
     - 健康检查改为 `wget -q -O - http://localhost:8090/api/v1/health || exit 1`。
   - 文件：`infrastructure/docker/docker-compose.prod.yml`
     - backend 健康检查统一到 `/api/v1/health`，使用 `wget` 以适配 alpine。

5) CI 扩充（构建与前端测试）
   - 文件：`.github/workflows/ci.yml`
     - 在后端测试后新增 Web 测试与构建步骤：`npm run test:web`、`npm run build`。

验收标准（DoD）：
- 本地：`make setup && make dev` 服务可起，`GET /api/v1/health` 返回 200。
- CI：工作流成功执行 Lint/Type-Check/后端测试/Web测试/构建。
- 生成接口：`POST /api/v1/generation/generate` 可走通主流程（需配置 `OPENAI_API_KEY` 或在 dev 使用mock/跳过外呼）。

回滚策略：对 Docker/CI 变动均有单独提交；必要时回退该提交即可。

---

## 里程碑 M1（2–3 天）— 可观测性与运行质量

目标：可定位、可告警、可度量。

工作项：
1) 结构化日志
   - 选型：Pino（或按团队偏好 Winston）。
   - 在 `LoggingInterceptor` 注入 `requestId` 并贯穿输出；统一JSON格式。

2) 健康检查完善
   - 在现有 `HealthModule` 中落地对 Redis、MinIO、外部AI（OpenAI）真实连接检查（替换 TODO 占位）。

3) 指标暴露
   - 提供 `/metrics`（Prometheus 格式）或最小 OTel 集成（先就地 Prometheus，后续接 OTel）。

DoD：日志含 requestId；健康检查覆盖 DB/Redis/MinIO/外部AI；/metrics 可被抓取。

---

## 里程碑 M2（3–4 天）— 架构演进最小闭环

目标：模块解耦与版本治理。

工作项：
1) 事件驱动（最小可用）
   - 集成 `@nestjs/event-emitter`；在 Users/Generation 发出领域事件；Analytics/Notifications 订阅。

2) API 版本化
   - 启用 Nest 版本化（`app.enableVersioning` + `@Version('1')`），与 `api/v1` 路由保持一致。

3) DTO/验证强化
   - 补强注册/登录/生成等 DTO 的校验（Transform/ValidateNested/自定义规则）。

DoD：事件可发布/订阅，控制器带版本标记，核心 DTO 校验完备且响应一致。

---

## 里程碑 M3（2–3 天）— CQRS 与缓存治理

目标：读写分离与热点优化。

工作项：
1) CQRS 试点（Users）
   - 引入 Commands/Queries；抽离复杂读写逻辑；建立最小用例（CreateUser / GetUser）。

2) 缓存策略
   - `CacheInterceptor` + Redis：对 `/templates`、`/generation/models` 等只读热点设置 TTL；在写路径精确失效。

3) 文档完善
   - Swagger 示例、错误码、鉴权说明补齐。

DoD：Users 读写经 Handler，热点接口命中可观测，Swagger 可作对外参考。

---

## 执行与沟通机制

- 每日小结：提交记录与变更说明同步到 PR 描述与项目看板。
- 风险与依赖：遇到外部依赖变更（如 OpenAI API）需即时评估是否切换为可配置 Provider。
- 验证顺序：先小范围改动跑单测→再 e2e→再容器化→最后 CI 走全链路。

## 附：主要受影响文件清单

- 依赖与构建：`package.json`（根）、`backend/package.json`、`nx.json`。
- 生成模块：`backend/src/modules/generation/**`、`backend/src/generation/providers/**`。
- 测试：`backend/jest.config.json`、`.github/workflows/ci.yml`。
- 容器：`infrastructure/docker/Dockerfile`、`infrastructure/docker/docker-compose.prod.yml`。
- 健康与指标：`backend/src/health/**`、（后续）`metrics` 暴露。

