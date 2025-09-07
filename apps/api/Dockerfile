# 后端API Dockerfile
FROM node:20-alpine AS base

# 安装pnpm
RUN npm install -g pnpm

# 设置工作目录
WORKDIR /app

# 复制根目录的package.json和pnpm配置
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# 复制共享类型包
COPY packages/shared-types ./packages/shared-types

# 复制后端应用
COPY apps/api ./apps/api

# 安装所有依赖
RUN pnpm install --frozen-lockfile

# 构建共享类型包
RUN pnpm --filter @zenban/shared-types build

# 生成Prisma客户端
RUN pnpm --filter api exec prisma generate

# 构建应用
RUN pnpm --filter api build

# 生产阶段
FROM node:20-alpine AS production

# 安装pnpm 和 curl（用于健康检查）
RUN npm install -g pnpm && \
    apk add --no-cache curl

# 创建非root用户
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

WORKDIR /app

# 复制必要的配置文件
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared-types ./packages/shared-types
COPY apps/api/package.json ./apps/api/

# 安装生产依赖
RUN pnpm install --frozen-lockfile --prod

# 构建共享类型
RUN pnpm --filter @zenban/shared-types build

# 复制构建产物
COPY --from=base /app/apps/api/dist ./apps/api/dist
COPY --from=base /app/apps/api/prisma ./apps/api/prisma
COPY --from=base /app/apps/api/generated ./apps/api/generated

# 设置权限
RUN chown -R nestjs:nodejs /app
USER nestjs

# 暴露端口
EXPOSE 8080

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

# 启动命令
CMD ["pnpm", "--filter", "api", "start:prod"]
