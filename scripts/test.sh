#!/usr/bin/env bash
# Foundry/Forge 测试运行脚本
# 用法：./scripts/test.sh [forge|forge-coverage|hardhat|lint]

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
  forge-coverage)
    if ! command -v forge &> /dev/null; then
      echo "forge 未安装，请先安装 Foundry: https://book.getfoundry.sh/getting-started/installation"
      exit 1
    fi
    cd "$ROOT"
    echo "Running forge coverage..."
    forge coverage --report lcov
    echo "Coverage report generated: lcov.info"
    if command -v python3 &> /dev/null; then
      python3 scripts/check-coverage.py lcov.info
    else
      echo "python3 未安装，跳过覆盖率数字解析（lcov.info 仍已生成）"
    fi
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
  lint)
    if ! command -v solhint &> /dev/null; then
      echo "solhint 未安装，正在安装..."
      npm install -g solhint@latest
    fi
    cd "$ROOT"
    echo "Running solhint..."
    solhint 'contracts/**/*.sol' 'contracts/**/*.sol.example'
    ;;
  *)
    echo "未知模式: $MODE (可选 forge|forge-coverage|hardhat|lint)"
    exit 1
    ;;
esac

echo "=== 测试完成 ==="
