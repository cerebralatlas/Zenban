#!/bin/bash

# Kanban项目一键部署脚本

set -e

echo "🚀 开始部署 zenban 项目..."

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null 2>&1; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

# 检查环境变量文件
if [ ! -f .env ]; then
    if [ -f env.example ]; then
        echo "📝 复制环境变量示例文件..."
        cp env.example .env
        echo "⚠️  请编辑 .env 文件设置正确的环境变量"
        echo "⚠️  特别注意修改 JWT_SECRET 和数据库密码"
    else
        echo "❌ 未找到环境变量文件，请创建 .env 文件"
        exit 1
    fi
fi

# 停止现有容器
echo "🛑 停止现有容器..."
docker-compose down --remove-orphans

# 清理旧镜像（可选）- 跳过交互式输入
read -p "🗑️  是否清理旧的Docker镜像？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🧹 清理旧镜像..."
    docker system prune -f
    docker image prune -f
fi

# 构建和启动服务
echo "🔨 构建Docker镜像..."
docker-compose build --no-cache

echo "🚀 启动服务..."
docker-compose up -d

# 等待数据库启动
echo "⏳ 等待数据库启动..."
sleep 10

# 等待API容器健康
echo "⏳ 等待API服务就绪..."
timeout=60
while [ $timeout -gt 0 ]; do
    if docker-compose exec api curl -f http://localhost:8080/health > /dev/null 2>&1; then
        echo "✅ API服务已就绪"
        break
    fi
    echo "等待API服务启动... ($timeout 秒剩余)"
    sleep 5
    timeout=$((timeout - 5))
done

if [ $timeout -eq 0 ]; then
    echo "❌ API服务启动超时"
    docker-compose logs api --tail=20
    exit 1
fi

# 运行数据库迁移
echo "📊 运行数据库迁移..."
docker-compose exec -w /app/apps/api api npx prisma migrate deploy || {
    echo "❌ 数据库迁移失败"
    docker-compose logs api --tail=20
    exit 1
}

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

echo ""
echo "✅ 部署完成！"
echo ""
echo "🌐 前端访问地址: http://localhost:${WEB_PORT:-3000}"
echo "🔌 后端API地址: http://localhost:${API_PORT:-8080}"
echo "📊 数据库地址: localhost:${POSTGRES_PORT:-5432}"
echo ""
echo "📝 查看日志: docker-compose logs -f"
echo "🛑 停止服务: docker-compose down"
echo ""
