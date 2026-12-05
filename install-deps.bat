@echo off
REM Install Foundry dependencies
REM Run this when network access to GitHub is available

echo Installing OpenZeppelin Contracts...
forge install OpenZeppelin/openzeppelin-contracts@v5.0.2 --no-commit

echo Installing OpenZeppelin Contracts Upgradeable...
forge install OpenZeppelin/openzeppelin-contracts-upgradeable@v5.0.2 --no-commit

echo Installing Forge Standard Library...
forge install foundry-rs/forge-std@v1.9.4 --no-commit

echo Dependencies installed. Run 'forge build' to compile.
