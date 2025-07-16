#!/bin/bash

# ImagineCreator 开发环境启动脚本

set -e

echo "🚀 启动 ImagineCreator 开发环境..."

# 检查依赖
echo "📋 检查依赖..."
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 18+"
    exit 1
fi

# 创建环境变量文件
if [ ! -f .env ]; then
    echo "📝 创建环境变量文件..."
    cp .env.example .env
    echo "✅ 请编辑 .env 文件配置必要的环境变量"
fi

# 启动基础服务
echo "🔧 启动基础服务 (PostgreSQL, Redis, Kafka)..."
docker-compose -f infrastructure/docker/docker-compose.dev.yml up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose -f infrastructure/docker/docker-compose.dev.yml ps

# 安装依赖
echo "📦 安装依赖..."
if [ ! -d "node_modules" ]; then
    npm install
fi

if [ ! -d "frontend/node_modules" ]; then
    cd frontend && npm install && cd ..
fi

# 数据库初始化
echo "🗄️ 初始化数据库..."
echo "数据库将通过 init-db.sql 自动初始化"

# 提示下一步
echo ""
echo "✅ 开发环境启动完成！"
echo ""
echo "🌐 服务地址:"
echo "  - PostgreSQL: localhost:5442"
echo "  - Redis: localhost:6389"
echo "  - Kafka: localhost:9102"
echo "  - Kafka UI: http://localhost:8091"
echo "  - MinIO API: http://localhost:9010"
echo "  - MinIO Console: http://localhost:9011"
echo ""
echo "📚 下一步:"
echo "  1. 编辑 .env 文件配置 API keys"
echo "  2. cd frontend && npm run dev  # 启动前端"
echo "  3. cd backend && npm run dev   # 启动后端"
echo ""
echo "🛑 停止服务: npm run stop:services"