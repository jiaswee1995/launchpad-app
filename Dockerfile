# 阶段 1: 构建 Node.js 后端项目
FROM node:23 AS backend_builder
WORKDIR /app

# 复制依赖文件并安装依赖
COPY web/package.json web/yarn.lock ./
RUN yarn install --frozen-lockfile

# 复制源码并构建（如果有编译步骤的话，比如 TypeScript）
COPY web ./
RUN yarn build || echo "No build step, skipping"

# 阶段 2: 构建 UMIJS 前端项目
FROM node:23 AS vite_builder
WORKDIR /app/html5

COPY ./html5/ .

RUN yarn install --frozen-lockfile
RUN yarn build

# 阶段 3: 运行镜像
FROM nginx:latest
WORKDIR /app

# 复制 Node.js 后端到镜像
COPY --from=backend_builder /app ./

# 复制构建好的前端静态文件
COPY --from=vite_builder /app/html5/dist /usr/share/nginx/html

# 复制 Nginx 配置
COPY nginx.conf /etc/nginx/nginx.conf

# 安装 Node.js 18 + Yarn（去掉重复安装的 nodejs）
RUN apt-get update && apt-get install -y \
    curl jq coreutils gnupg ca-certificates unzip zip python3 python3-pip awscli \
 && curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
 && apt-get install -y nodejs \
 && npm i -g yarn serve \
 && apt-get clean && rm -rf /var/lib/apt/lists/*

# 创建日志目录
RUN mkdir -p /app/logs

# 暴露端口
EXPOSE 80

# 启动 Node 后端服务和 nginx
CMD ["sh", "-c", "nohup yarn start & nginx -g 'daemon off;'"]
