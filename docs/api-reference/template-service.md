# Template Service API 文档

## 概述

Template Service提供AI图像生成模板的管理功能，包括模板创建、编辑、分类、搜索、版本控制等核心功能。服务运行在端口8093，支持智能搜索和模板推荐系统。

## 服务信息

- **服务名称**: Template Service
- **版本**: v1.0
- **端口**: 8093
- **基础URL**: `/api/v1/templates`
- **健康检查**: `GET /health`
- **OpenAPI文档**: `/api-docs`

## 数据模型

### PromptTemplate 模板模型
```typescript
interface PromptTemplate {
  id: string;                    // 模板唯一标识
  title: string;                 // 模板标题
  description: string;           // 模板描述
  content: string;               // 模板内容/提示词
  
  // 分类和标签
  categoryId: string;            // 主分类ID
  subcategoryId?: string;        // 子分类ID
  tags: string[];                // 标签列表
  
  // 模板配置
  parameters: TemplateParameters; // 可配置参数
  metadata: TemplateMetadata;    // 模板元数据
  
  // 权限和可见性
  visibility: 'public' | 'private' | 'shared'; // 可见性
  authorId: string;              // 创建者ID
  authorInfo: UserBasicInfo;     // 创建者信息
  
  // 使用统计
  usage: TemplateUsage;          // 使用统计
  rating: TemplateRating;        // 评分信息
  
  // 版本控制
  version: string;               // 版本号
  parentId?: string;             // 父模板ID（用于fork/衍生）
  isActive: boolean;             // 是否激活
  
  // 时间戳
  createdAt: Date;               // 创建时间
  updatedAt: Date;               // 更新时间
  publishedAt?: Date;            // 发布时间
}

// 模板参数配置
interface TemplateParameters {
  // 图像生成参数
  imageSettings: {
    aspectRatio: string;         // 宽高比 (16:9, 1:1, 9:16等)
    quality: 'draft' | 'standard' | 'high' | 'ultra'; // 质量等级
    style: string[];             // 支持的风格列表
    size: string[];              // 支持的尺寸
  };
  
  // 可变参数
  variables: {
    name: string;                // 参数名
    type: 'text' | 'number' | 'select' | 'boolean'; // 参数类型
    label: string;               // 显示标签
    description?: string;        // 参数说明
    defaultValue?: any;          // 默认值
    options?: string[];          // 选项（select类型）
    validation?: {
      required?: boolean;
      min?: number;
      max?: number;
      pattern?: string;
    };
  }[];
  
  // 高级设置
  advanced: {
    negativePrompt?: string;     // 负面提示词
    seed?: number;               // 随机种子
    steps?: number;              // 生成步数
    cfgScale?: number;           // CFG Scale
  };
}

// 模板元数据
interface TemplateMetadata {
  difficulty: 'beginner' | 'intermediate' | 'advanced'; // 难度等级
  estimatedTime: number;       // 预估生成时间（秒）
  requiredCredits: number;     // 所需积分
  supportedEngines: string[];  // 支持的AI引擎
  language: string;            // 语言
  features: string[];          // 特性标签
}

// 使用统计
interface TemplateUsage {
  totalUses: number;           // 总使用次数
  recentUses: number;          // 近期使用次数（30天）
  successRate: number;         // 成功率
  averageRating: number;       // 平均评分
  bookmarks: number;           // 收藏次数
  forks: number;               // 衍生次数
}

// 评分信息
interface TemplateRating {
  average: number;             // 平均分
  total: number;               // 总评分数
  distribution: {              // 评分分布
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}
```

### Category 分类模型
```typescript
interface Category {
  id: string;                  // 分类ID
  name: string;                // 分类名称
  description?: string;        // 分类描述
  icon?: string;               // 分类图标
  color?: string;              // 分类颜色
  parentId?: string;           // 父分类ID
  children?: Category[];       // 子分类
  templateCount: number;       // 模板数量
  isActive: boolean;           // 是否激活
  sortOrder: number;           // 排序权重
  createdAt: Date;
  updatedAt: Date;
}
```

## 模板管理接口

### 获取模板列表
```http
GET /api/v1/templates
Authorization: Bearer <access-token>
Query Parameters:
  - page: 页码
  - limit: 每页数量
  - category: 分类ID
  - tags: 标签过滤（逗号分隔）
  - visibility: 可见性过滤
  - sortBy: 排序字段 (created, updated, usage, rating)
  - sortOrder: 排序方向 (asc, desc)
  - search: 搜索关键词
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "template_abc123",
      "title": "现代都市风景摄影",
      "description": "生成现代城市建筑风景的专业摄影效果",
      "categoryId": "cat_photography",
      "tags": ["urban", "landscape", "photography", "modern"],
      "visibility": "public",
      "authorInfo": {
        "id": "user_123",
        "username": "photomaster",
        "avatar": "https://cdn.example.com/avatars/user_123.jpg"
      },
      "usage": {
        "totalUses": 1542,
        "recentUses": 89,
        "successRate": 0.94,
        "averageRating": 4.6,
        "bookmarks": 234
      },
      "metadata": {
        "difficulty": "intermediate",
        "estimatedTime": 45,
        "requiredCredits": 5
      },
      "createdAt": "2025-07-15T10:30:00Z",
      "updatedAt": "2025-07-18T14:20:00Z"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 156,
      "totalPages": 8,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### 获取模板详情
```http
GET /api/v1/templates/{templateId}
Authorization: Bearer <access-token>
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "template_abc123",
    "title": "现代都市风景摄影",
    "description": "生成现代城市建筑风景的专业摄影效果图，适合建筑设计和城市规划展示",
    "content": "A stunning cityscape photograph of {city_name} during {time_of_day}, featuring modern skyscrapers and urban architecture. Shot with professional camera settings, {weather_condition}, highly detailed, 8K resolution.",
    "categoryId": "cat_photography",
    "subcategoryId": "cat_urban_photography",
    "tags": ["urban", "landscape", "photography", "modern", "cityscape"],
    "parameters": {
      "imageSettings": {
        "aspectRatio": "16:9",
        "quality": "high",
        "style": ["photorealistic", "cinematic"],
        "size": ["1024x576", "1920x1080", "2560x1440"]
      },
      "variables": [
        {
          "name": "city_name",
          "type": "text",
          "label": "城市名称",
          "description": "要生成的城市名称",
          "defaultValue": "Tokyo",
          "validation": {
            "required": true
          }
        },
        {
          "name": "time_of_day",
          "type": "select",
          "label": "时间",
          "options": ["golden hour", "blue hour", "sunrise", "sunset", "night"],
          "defaultValue": "golden hour"
        },
        {
          "name": "weather_condition",
          "type": "select",
          "label": "天气条件",
          "options": ["clear sky", "cloudy", "foggy", "rainy", "stormy"],
          "defaultValue": "clear sky"
        }
      ],
      "advanced": {
        "negativePrompt": "blurry, low quality, cartoon, anime, painting",
        "steps": 50,
        "cfgScale": 7.5
      }
    },
    "visibility": "public",
    "authorId": "user_123",
    "authorInfo": {
      "id": "user_123",
      "username": "photomaster",
      "displayName": "Photo Master",
      "avatar": "https://cdn.example.com/avatars/user_123.jpg",
      "verified": true
    },
    "usage": {
      "totalUses": 1542,
      "recentUses": 89,
      "successRate": 0.94,
      "averageRating": 4.6,
      "bookmarks": 234,
      "forks": 12
    },
    "rating": {
      "average": 4.6,
      "total": 187,
      "distribution": {
        "5": 95,
        "4": 67,
        "3": 18,
        "2": 5,
        "1": 2
      }
    },
    "version": "1.2.0",
    "isActive": true,
    "createdAt": "2025-07-15T10:30:00Z",
    "updatedAt": "2025-07-18T14:20:00Z",
    "publishedAt": "2025-07-15T11:00:00Z"
  }
}
```

### 创建模板
```http
POST /api/v1/templates
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "title": "梦幻森林场景",
  "description": "生成神秘梦幻的森林场景",
  "content": "A mystical enchanted forest with {lighting_type} lighting, featuring ancient trees, {magical_elements}, ethereal atmosphere, high quality, detailed.",
  "categoryId": "cat_fantasy",
  "tags": ["forest", "fantasy", "mystical", "nature"],
  "parameters": {
    "imageSettings": {
      "aspectRatio": "16:9",
      "quality": "high",
      "style": ["fantasy", "mystical"],
      "size": ["1024x576", "1920x1080"]
    },
    "variables": [
      {
        "name": "lighting_type",
        "type": "select",
        "label": "光照类型",
        "options": ["soft moonlight", "golden sunbeams", "magical glow"],
        "defaultValue": "soft moonlight"
      },
      {
        "name": "magical_elements",
        "type": "select",
        "label": "魔法元素",
        "options": ["floating particles", "glowing flowers", "fairy lights"],
        "defaultValue": "floating particles"
      }
    ]
  },
  "visibility": "public",
  "metadata": {
    "difficulty": "beginner",
    "estimatedTime": 30,
    "requiredCredits": 3
  }
}
```

### 更新模板
```http
PUT /api/v1/templates/{templateId}
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "title": "梦幻森林场景 v2",
  "description": "升级版神秘梦幻森林场景生成器",
  "content": "Updated prompt content...",
  "tags": ["forest", "fantasy", "mystical", "nature", "upgraded"]
}
```

### 删除模板
```http
DELETE /api/v1/templates/{templateId}
Authorization: Bearer <access-token>
```

## 模板分类接口

### 获取分类列表
```http
GET /api/v1/templates/categories
Query Parameters:
  - includeChildren: 是否包含子分类
  - activeOnly: 只返回激活的分类
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "cat_photography",
      "name": "摄影",
      "description": "专业摄影风格模板",
      "icon": "camera",
      "color": "#4A90E2",
      "templateCount": 156,
      "children": [
        {
          "id": "cat_urban_photography",
          "name": "城市摄影",
          "templateCount": 45
        },
        {
          "id": "cat_nature_photography",
          "name": "自然摄影",
          "templateCount": 67
        }
      ]
    },
    {
      "id": "cat_fantasy",
      "name": "奇幻",
      "description": "奇幻和魔法主题模板",
      "icon": "magic-wand",
      "color": "#9B59B6",
      "templateCount": 89
    }
  ]
}
```

### 创建分类
```http
POST /api/v1/templates/categories
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "科幻",
  "description": "科幻题材模板",
  "icon": "rocket",
  "color": "#E74C3C",
  "parentId": null,
  "sortOrder": 100
}
```

## 模板搜索接口

### 智能搜索
```http
GET /api/v1/templates/search
Authorization: Bearer <access-token>
Query Parameters:
  - q: 搜索关键词
  - category: 分类过滤
  - tags: 标签过滤
  - difficulty: 难度过滤
  - sortBy: 排序方式 (relevance, rating, usage, created)
  - page: 页码
  - limit: 每页数量
```

**示例请求**:
```http
GET /api/v1/templates/search?q=urban photography&category=cat_photography&difficulty=intermediate&sortBy=rating
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": "template_abc123",
        "title": "现代都市风景摄影",
        "description": "生成现代城市建筑风景的专业摄影效果",
        "relevanceScore": 0.95,
        "matchedFields": ["title", "tags", "description"],
        "highlightedContent": "现代<em>都市</em>风景<em>摄影</em>",
        "usage": {
          "averageRating": 4.6,
          "totalUses": 1542
        }
      }
    ],
    "suggestions": [
      "city photography",
      "street photography",
      "architectural photography"
    ],
    "facets": {
      "categories": [
        {"id": "cat_photography", "name": "摄影", "count": 23},
        {"id": "cat_urban", "name": "城市", "count": 15}
      ],
      "tags": [
        {"name": "urban", "count": 18},
        {"name": "photography", "count": 23},
        {"name": "modern", "count": 12}
      ]
    }
  },
  "meta": {
    "query": "urban photography",
    "totalResults": 47,
    "searchTime": 0.023
  }
}
```

### 推荐模板
```http
GET /api/v1/templates/recommendations
Authorization: Bearer <access-token>
Query Parameters:
  - based_on: 基于的模板ID
  - type: 推荐类型 (similar, trending, personal)
  - limit: 推荐数量
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "recommendations": [
      {
        "id": "template_def456",
        "title": "都市夜景摄影",
        "reason": "similar_style",
        "confidence": 0.89,
        "usage": {
          "averageRating": 4.7,
          "totalUses": 892
        }
      }
    ],
    "recommendationType": "similar",
    "basedOn": "template_abc123"
  }
}
```

## 模板版本控制

### 获取版本历史
```http
GET /api/v1/templates/{templateId}/versions
Authorization: Bearer <access-token>
```

### 创建新版本
```http
POST /api/v1/templates/{templateId}/versions
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "versionNote": "优化了提示词结构，提高生成质量",
  "changes": [
    "添加了新的变量参数",
    "优化了默认设置",
    "修复了已知问题"
  ]
}
```

### Fork模板（创建衍生版本）
```http
POST /api/v1/templates/{templateId}/fork
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "title": "个人定制版都市摄影",
  "description": "基于原模板的个人定制版本",
  "visibility": "private"
}
```

## 模板评价接口

### 评价模板
```http
POST /api/v1/templates/{templateId}/ratings
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "rating": 5,
  "comment": "非常棒的模板，生成效果很好！",
  "tags": ["excellent", "easy_to_use", "high_quality"]
}
```

### 获取模板评价
```http
GET /api/v1/templates/{templateId}/ratings
Query Parameters:
  - page: 页码
  - limit: 每页数量
  - sortBy: 排序方式 (newest, oldest, rating)
```

## 模板收藏接口

### 收藏模板
```http
POST /api/v1/templates/{templateId}/bookmark
Authorization: Bearer <access-token>
```

### 取消收藏
```http
DELETE /api/v1/templates/{templateId}/bookmark
Authorization: Bearer <access-token>
```

### 获取我的收藏
```http
GET /api/v1/templates/bookmarks
Authorization: Bearer <access-token>
Query Parameters:
  - page: 页码
  - limit: 每页数量
  - category: 分类过滤
```

## 模板统计接口

### 获取模板统计数据
```http
GET /api/v1/templates/{templateId}/analytics
Authorization: Bearer <creator-token>
Query Parameters:
  - timeRange: 时间范围 (day, week, month, year)
  - metrics: 指标类型 (usage, ratings, bookmarks)
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalUses": 1542,
      "recentUses": 89,
      "successRate": 0.94,
      "averageRating": 4.6,
      "bookmarks": 234,
      "revenue": 7710
    },
    "trends": {
      "usage": [
        {"date": "2025-07-19", "count": 23},
        {"date": "2025-07-18", "count": 34}
      ],
      "ratings": [
        {"date": "2025-07-19", "average": 4.7, "count": 8},
        {"date": "2025-07-18", "average": 4.5, "count": 12}
      ]
    },
    "demographics": {
      "userLevels": {
        "beginner": 45,
        "intermediate": 38,
        "advanced": 17
      },
      "regions": {
        "North America": 35,
        "Europe": 28,
        "Asia": 37
      }
    }
  }
}
```

## 管理员接口

### 审核模板
```http
PUT /api/v1/templates/{templateId}/review
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "approved",  // approved, rejected, pending
  "feedback": "模板质量很好，符合平台标准",
  "category": "cat_photography"  // 可选：重新分类
}
```

### 获取待审核模板
```http
GET /api/v1/templates/pending-review
Authorization: Bearer <admin-token>
Query Parameters:
  - page: 页码
  - limit: 每页数量
  - category: 分类过滤
  - submittedAfter: 提交时间过滤
```

### 设置推荐模板
```http
POST /api/v1/templates/{templateId}/feature
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "featured": true,
  "featuredUntil": "2025-08-31T23:59:59Z",
  "reason": "高质量模板推荐"
}
```

## 错误代码说明

| 错误代码 | HTTP状态 | 描述 | 解决方案 |
|----------|----------|------|----------|
| `TEMPLATE_NOT_FOUND` | 404 | 模板不存在 | 检查模板ID是否正确 |
| `TEMPLATE_ACCESS_DENIED` | 403 | 无权限访问模板 | 检查模板可见性和用户权限 |
| `TEMPLATE_INVALID_FORMAT` | 400 | 模板格式无效 | 检查模板结构和参数 |
| `TEMPLATE_TITLE_EXISTS` | 409 | 模板标题已存在 | 使用不同的标题 |
| `TEMPLATE_QUOTA_EXCEEDED` | 429 | 模板创建配额超限 | 等待配额重置或升级账户 |
| `CATEGORY_NOT_FOUND` | 404 | 分类不存在 | 检查分类ID |
| `RATING_ALREADY_EXISTS` | 409 | 已对此模板评价过 | 更新现有评价 |
| `BOOKMARK_ALREADY_EXISTS` | 409 | 已收藏此模板 | 模板已在收藏列表中 |

## 速率限制

| 端点类别 | 限制 | 时间窗口 | 说明 |
|----------|------|----------|------|
| 模板查询 | 1000次 | 小时 | 获取模板列表和详情 |
| 模板创建 | 10次 | 小时 | 创建新模板 |
| 模板更新 | 50次 | 小时 | 更新模板内容 |
| 搜索查询 | 500次 | 小时 | 模板搜索 |
| 评价操作 | 20次 | 小时 | 评价和收藏操作 |

## 示例代码

### JavaScript/TypeScript客户端
```typescript
import { TemplateServiceAPI } from '@imagine-creator/api-sdk';

const templateAPI = new TemplateServiceAPI({
  baseURL: 'https://api.imagecreator.com',
  apiKey: 'your-api-key'
});

// 搜索模板
const searchResults = await templateAPI.search({
  q: 'urban photography',
  category: 'cat_photography',
  difficulty: 'intermediate',
  sortBy: 'rating'
});

// 获取模板详情
const template = await templateAPI.getById('template_abc123');

// 创建新模板
const newTemplate = await templateAPI.create({
  title: '我的自定义模板',
  content: 'Custom prompt content...',
  categoryId: 'cat_fantasy',
  visibility: 'public'
});

// 收藏模板
await templateAPI.bookmark('template_abc123');

// 评价模板
await templateAPI.rate('template_abc123', {
  rating: 5,
  comment: '非常好用的模板！'
});
```

### cURL示例
```bash
# 搜索模板
curl -X GET "https://api.imagecreator.com/api/v1/templates/search?q=urban&category=cat_photography" \
  -H "Authorization: Bearer your-jwt-token"

# 获取模板详情
curl -X GET "https://api.imagecreator.com/api/v1/templates/template_abc123" \
  -H "Authorization: Bearer your-jwt-token"

# 创建模板
curl -X POST "https://api.imagecreator.com/api/v1/templates" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Custom Template",
    "content": "A beautiful {subject} in {style} style",
    "categoryId": "cat_art",
    "tags": ["custom", "art"]
  }'

# 收藏模板
curl -X POST "https://api.imagecreator.com/api/v1/templates/template_abc123/bookmark" \
  -H "Authorization: Bearer your-jwt-token"
```

## 相关文档

- [AI Agent Service API](./ai-agent-service.md) - AI代理服务接口
- [User Service API](./user-service.md) - 用户管理接口
- [Generation Service API](./generation-service.md) - 图像生成接口
- [智能搜索系统设计](../technical/intelligent-search-architecture.md)

---

**服务负责人**: 模板管理团队  
**文档版本**: v1.0  
**最后更新**: 2025-07-19