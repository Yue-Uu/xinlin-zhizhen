FROM node:20-alpine

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 复制依赖配置
COPY package.json pnpm-lock.yaml ./
COPY patches/ ./patches/

# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源码
COPY . .

# 构建前端和后端
RUN pnpm build

# 暴露端口
EXPOSE 3000

# 启动
CMD ["node", "dist/index.js"]
