#!/bin/bash
# 一键部署到 GitHub Pages：构建 dist 并推送到 gh-pages 分支
set -e
cd "$(dirname "$0")/.."

npm run build

rm -rf /tmp/cp-pages
mkdir -p /tmp/cp-pages
cp -r dist/* /tmp/cp-pages/
touch /tmp/cp-pages/.nojekyll

cd /tmp/cp-pages
git init -q -b gh-pages
git add -A
git commit -q -m "deploy $(date +%F-%H%M%S)" || true
git remote add origin https://github.com/Jax227/cp-lab-suite.git

# 本机直连 github.com 不稳定时走 clash 代理；若直连可用可去掉这两行
git -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 push -u origin gh-pages --force

echo "✅ 已部署：https://jax227.github.io/cp-lab-suite/"
