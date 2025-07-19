# 文档目录结构说明

## 概述

本目录包含 ImagineCreator 项目的所有文档，按照内容类型和使用场景进行分类组织。

## 目录结构

```
docs/
├── README.md                     # 主要项目说明文档
├── api/                         # API文档 (待完善)
├── deployment/                  # 部署文档 (待完善)
├── best-practices/              # 最佳实践文档
│   ├── jest-best-practices.md          # Jest测试最佳实践
│   ├── kafka-best-practices.md         # Kafka消息队列最佳实践
│   ├── nestjs-best-practices.md        # NestJS后端最佳实践
│   ├── nextjs-best-practices.md        # Next.js前端最佳实践
│   ├── postgresql-best-practices.md    # PostgreSQL数据库最佳实践
│   ├── shadcn-ui-best-practices.md     # shadcn/ui组件最佳实践
│   ├── tailwind-css-best-practices.md  # Tailwind CSS样式最佳实践
│   ├── typescript-best-practices.md    # TypeScript开发最佳实践
│   └── zustand-best-practices.md       # Zustand状态管理最佳实践
├── guides/                      # 开发指南
│   ├── DEVELOPMENT_ENV_Guide.md        # 开发环境配置指南
│   └── test_guide.md                   # 测试指南
└── technical/                   # 技术文档
    ├── ARCHITECTURE.md                 # 系统架构文档
    ├── PORT_CONFIGURATION.md          # 端口配置文档
    ├── nestjs-config-audit.md         # NestJS配置审计
    └── version-update-2025-07.md      # 版本更新记录
```

## 文档使用说明

### 新手入门推荐阅读顺序

1. **项目概述**: 首先阅读 [README.md](./README.md) 了解项目整体情况
2. **开发环境**: 阅读
   [guides/DEVELOPMENT_ENV_Guide.md](./guides/DEVELOPMENT_ENV_Guide.md)
   配置开发环境
3. **系统架构**: 阅读 [technical/ARCHITECTURE.md](./technical/ARCHITECTURE.md)
   了解系统设计
4. **测试指南**: 阅读 [guides/test_guide.md](./guides/test_guide.md)
   了解测试策略
5. **最佳实践**: 根据使用的技术栈阅读 `best-practices/` 目录下的相关文档

### 按角色分类的文档

#### 前端开发者

- [guides/DEVELOPMENT_ENV_Guide.md](./guides/DEVELOPMENT_ENV_Guide.md) - 开发环境配置
- [best-practices/nextjs-best-practices.md](./best-practices/nextjs-best-practices.md) -
  Next.js最佳实践
- [best-practices/typescript-best-practices.md](./best-practices/typescript-best-practices.md) -
  TypeScript最佳实践
- [best-practices/tailwind-css-best-practices.md](./best-practices/tailwind-css-best-practices.md) -
  Tailwind CSS最佳实践
- [best-practices/zustand-best-practices.md](./best-practices/zustand-best-practices.md) - 状态管理最佳实践
- [best-practices/shadcn-ui-best-practices.md](./best-practices/shadcn-ui-best-practices.md) -
  UI组件最佳实践

#### 后端开发者

- [guides/DEVELOPMENT_ENV_Guide.md](./guides/DEVELOPMENT_ENV_Guide.md) - 开发环境配置
- [technical/ARCHITECTURE.md](./technical/ARCHITECTURE.md) - 系统架构
- [best-practices/nestjs-best-practices.md](./best-practices/nestjs-best-practices.md) -
  NestJS最佳实践
- [best-practices/typescript-best-practices.md](./best-practices/typescript-best-practices.md) -
  TypeScript最佳实践
- [best-practices/postgresql-best-practices.md](./best-practices/postgresql-best-practices.md) - 数据库最佳实践
- [best-practices/kafka-best-practices.md](./best-practices/kafka-best-practices.md) - 消息队列最佳实践

#### 测试工程师

- [guides/test_guide.md](./guides/test_guide.md) - 测试指南
- [best-practices/jest-best-practices.md](./best-practices/jest-best-practices.md) -
  Jest测试最佳实践

#### 运维工程师

- [technical/PORT_CONFIGURATION.md](./technical/PORT_CONFIGURATION.md) - 端口配置
- [deployment/](./deployment/) - 部署文档 (待完善)
- [technical/ARCHITECTURE.md](./technical/ARCHITECTURE.md) - 系统架构

#### 项目经理/架构师

- [README.md](./README.md) - 项目概述
- [technical/ARCHITECTURE.md](./technical/ARCHITECTURE.md) - 系统架构
- [technical/version-update-2025-07.md](./technical/version-update-2025-07.md) - 版本更新记录

## 文档维护

### 更新原则

- 所有文档必须与实际代码保持同步
- 新增功能必须同步更新相关文档
- 废弃功能必须及时删除或标记相关文档

### 贡献指南

1. 文档使用Markdown格式编写
2. 保持文档结构清晰，标题层次分明
3. 代码示例必须经过测试验证
4. 添加或修改文档时，请同步更新本目录说明

## 待完善的文档

### 高优先级

- [ ] API文档 (`api/` 目录)
- [ ] 部署文档 (`deployment/` 目录)
- [ ] 故障排除指南
- [ ] 性能优化指南

### 中优先级

- [ ] 数据库迁移指南
- [ ] 监控和日志指南
- [ ] 安全最佳实践
- [ ] 代码审查指南

### 低优先级

- [ ] 新人入职指南
- [ ] 开发工具推荐
- [ ] 常见问题FAQ
- [ ] 项目历史和决策记录

## 相关链接

- [项目仓库](https://github.com/your-org/imagine-creator)
- [问题追踪](https://github.com/your-org/imagine-creator/issues)
- [技术文档](./technical/)
- [最佳实践](./best-practices/)

---

_最后更新: 2024-07-17_
