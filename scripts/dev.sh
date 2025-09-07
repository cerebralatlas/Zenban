#!/bin/bash

# Zenban项目开发环境启动脚本

set -e

echo "🚀 启动 zenban 开发环境..."

# 检查环境变量文件
if [ ! -f .env ]; then
    if [ -f env.example ]; then
        echo "📝 复制环境变量示例文件..."
        cp env.example .env
        echo "✅ 已创建 .env 文件，使用默认开发配置"
    fi
fi

# 启动开发数据库
echo "📊 启动开发数据库..."
docker-compose -f docker-compose.dev.yml up -d

# 等待数据库启动
echo "⏳ 等待数据库启动..."
sleep 5

# 检查数据库是否需要迁移
echo "🔍 检查数据库迁移状态..."
if [ ! -d "apps/api/prisma/migrations" ] || [ -z "$(ls -A apps/api/prisma/migrations 2>/dev/null)" ]; then
    echo "📊 初始化数据库..."
    cd apps/api
    pnpm exec prisma migrate dev --name init
    cd ../..
else
    echo "📊 运行数据库迁移..."
    cd apps/api
    pnpm exec prisma migrate deploy
    cd ../..
fi

# 启动开发服务器
echo "🚀 启动前后端开发服务器..."
echo "📍 后端API: http://localhost:8080"
echo "📍 前端Web: http://localhost:3000"
echo ""
echo "💡 使用 Ctrl+C 停止开发服务器"
echo "💡 使用 docker-compose -f docker-compose.dev.yml down 停止数据库"
echo ""

# 启动开发服务器
pnpm dev
