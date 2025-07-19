# 端口配置汇总

## 服务端口分配

为了避免与其他项目的端口冲突，ImagineCreator 项目采用了 "+10" 的端口偏移策略。

### 基础服务端口

| 服务          | 原端口 | 新端口 | 说明                |
| ------------- | ------ | ------ | ------------------- |
| PostgreSQL    | 5432   | 5442   | 主数据库 + pgvector |
| Redis         | 6379   | 6389   | 缓存服务            |
| Zookeeper     | 2181   | 2191   | Kafka 依赖          |
| Kafka         | 9092   | 9102   | 消息队列            |
| Kafka UI      | 8081   | 8091   | Kafka 管理界面      |
| MinIO API     | 9000   | 9010   | 对象存储 API        |
| MinIO Console | 9001   | 9011   | MinIO 管理界面      |

### 应用服务端口

| 服务               | 原端口 | 新端口 | 说明                  |
| ------------------ | ------ | ------ | --------------------- |
| Frontend           | 3000   | 3010   | Next.js 前端应用      |
| API Gateway        | 8080   | 8090   | API 网关              |
| User Service       | 8081   | 8091   | 用户服务（预留）      |
| AI Agent Service   | 8082   | 8092   | AI Agent 服务（预留） |
| Template Service   | 8083   | 8093   | 模板服务（预留）      |
| Generation Service | 8084   | 8094   | 图像生成服务（预留）  |
| Prometheus         | 9090   | 9100   | 监控指标              |
| Grafana            | 3001   | 3011   | 监控面板              |

## 环境变量

### 数据库连接

```bash
DATABASE_URL=postgresql://imagine_user:imagine_pass@localhost:5442/imagine_creator
REDIS_URL=redis://localhost:6389
```

### 消息队列

```bash
KAFKA_BROKERS=localhost:9102
```

### 应用端口

```bash
PORT=3010  # 前端端口
API_URL=http://localhost:8090  # API 网关
```

## 访问地址

### 开发环境访问地址

- **前端应用**: http://localhost:3010
- **API 网关**: http://localhost:8090
- **Kafka 管理**: http://localhost:8091
- **MinIO 管理**: http://localhost:9011
- **监控面板**: http://localhost:3011

### Docker 容器内部通信

容器内部服务仍使用标准端口进行通信：

- postgres:5432
- redis:6379
- kafka:9092
- zookeeper:2181

## 防火墙配置

如果部署到生产环境，需要开放以下端口：

### 必需端口（对外开放）

- 3010: 前端应用
- 8090: API 网关

### 管理端口（限制访问）

- 8091: Kafka UI
- 9011: MinIO 管理界面
- 3011: Grafana 监控

### 内部端口（禁止外部访问）

- 5442: PostgreSQL
- 6389: Redis
- 9102: Kafka
- 2191: Zookeeper
- 9010: MinIO API

## 端口检查命令

```bash
# 检查端口占用
netstat -tlnp | grep -E "(3010|5442|6389|8090|8091|9011|9102)"

# 或使用 lsof
lsof -i :3010
lsof -i :5442
lsof -i :6389

# 检查 Docker 容器端口
docker-compose -f infrastructure/docker/docker-compose.dev.yml ps
```

## 注意事项

1. **端口冲突**: 启动前请确保这些端口未被占用
2. **环境变量**: 更新 `.env` 文件中的端口配置
3. **客户端配置**: 前端代码中的 API 地址需要指向新端口
4. **文档同步**: 所有文档和配置文件已同步更新
5. **防火墙规则**: 生产环境需要相应调整防火墙配置

## 恢复原端口

如需恢复到标准端口，可以：

1. 修改 `docker-compose.dev.yml` 中的端口映射
2. 更新 `.env.example` 中的端口配置
3. 修改 `frontend/package.json` 中的启动端口
4. 更新 `next.config.js` 中的端口引用
