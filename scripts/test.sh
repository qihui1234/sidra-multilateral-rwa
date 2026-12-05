#!/usr/bin/env bash
# Foundry/Forge 测试运行脚本
# 用法：./scripts/test.sh [forge|hardhat]

set -euo pipefail

MODE="${1:-forge}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "=== SidraStart Milestone 2 单元测试 ==="
echo "Mode: $MODE"
echo "Root: $ROOT"

case "$MODE" in
  forge)
    if ! command -v forge &> /dev/null; then
      echo "forge 未安装，请先安装 Foundry: https://book.getfoundry.sh/getting-started/installation"
      exit 1
    fi
    cd "$ROOT"
    echo "Running forge test..."
    forge test -vvv
    ;;
  hardhat)
    if ! command -v npx &> /dev/null; then
      echo "npx 未安装，请先安装 Node.js"
      exit 1
    fi
    cd "$ROOT"
    if [ ! -f "hardhat.config.js" ] && [ ! -f "hardhat.config.ts" ]; then
      echo "未检测到 hardhat.config.js/ts，请先初始化 Hardhat 项目"
      echo "参考：npx hardhat init"
      exit 1
    fi
    echo "Running hardhat test..."
    npx hardhat test
    ;;
  *)
    echo "未知模式: $MODE (可选 forge|hardhat)"
    exit 1
    ;;
esac

echo "=== 测试完成 ==="
