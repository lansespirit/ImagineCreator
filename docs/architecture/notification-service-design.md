# Notification Service 架构设计

## 🎯 服务定位
独立的通知服务，负责跨平台通知投递和管理

## 📊 核心功能域
- 多渠道通知投递 (邮件、短信、推送、应用内)
- 智能重试和失败处理
- 模板管理和个性化
- 投递状态追踪和分析

## 🏗️ 微服务架构设计

### 数据库Schema: `notification_service`
```sql
-- 独立schema，完全隔离
CREATE SCHEMA IF NOT EXISTS notification_service;
```

### 核心实体设计
```typescript
// notification_service.notifications
@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  
  // 移除跨服务外键，使用UUID引用
  @Column({ name: 'target_user_id', type: 'uuid' })
  targetUserId!: string; // 引用user-service.users.id
  
  // 业务上下文 - 不建立外键关系
  @Column({ name: 'source_service', type: 'varchar', length: 100 })
  sourceService!: string; // 'user-service', 'generation-service', etc.
  
  @Column({ name: 'source_entity_id', type: 'uuid', nullable: true })
  sourceEntityId?: string; // 关联的业务实体ID
  
  // ... 其他字段保持不变
}
```

### 服务通信模式
```typescript
// Kafka事件驱动通信
interface NotificationRequestEvent {
  targetUserId: string;
  sourceService: string;
  sourceEntityId?: string;
  notificationType: NotificationType;
  channel: NotificationChannel;
  templateId: string;
  templateVariables: Record<string, any>;
  priority: NotificationPriority;
  scheduledAt?: Date;
}
```

## 🔄 服务集成点
1. **用户偏好获取**: 调用user-service REST API
2. **生成结果通知**: 监听generation-service Kafka事件
3. **模板管理**: 调用template-service REST API
4. **分析数据**: 发送事件到analytics-service

## 📈 扩展性设计
- 支持新通知渠道的插件化架构
- 支持A/B测试的模板系统
- 支持高并发的消息队列处理