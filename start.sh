#!/bin/bash

# 启动 Go 后端（修正路径）
/usr/bin/server &

# 启动 nginx
nginx -g "daemon off;"
