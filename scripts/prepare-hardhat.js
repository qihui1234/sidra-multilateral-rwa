/**
 * Prepare Solidity sources for Hardhat.
 *
 * The canonical contracts use the .sol.example extension under contracts/ so
 * that Foundry (which follows imports regardless of extension) and Solhint work.
 * Hardhat only compiles files ending in `.sol`, so this script mirrors them
 * into `hardhat-contracts/` with the proper extension before every Hardhat run.
 *
 * The single source of truth remains `contracts/`; `hardhat-contracts/` is
 * generated and git-ignored. Never edit the generated copies.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "contracts");
const OUT = path.join(ROOT, "hardhat-contracts");

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile() && entry.name.endsWith(".sol.example")) out.push(full);
  }
  return out;
}

function prepare() {
  if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  const files = walk(SRC);
  if (files.length === 0) {
    throw new Error("prepare-hardhat: no .sol.example files found under contracts/");
  }

  for (const file of files) {
    const rel = path.relative(SRC, file).replace(/\.sol\.example$/, ".sol");
    const dest = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(file, dest);
  }

  // Pull ERC1967Proxy into the compilation set so getContractFactory can find it.
  fs.writeFileSync(
    path.join(OUT, "HardhatImports.sol"),
    "// SPDX-License-Identifier: MIT\n" +
    "pragma solidity ^0.8.20;\n" +
    'import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";\n'
  );

  console.log(`prepare-hardhat: mirrored ${files.length} contracts into hardhat-contracts/`);
  return files.length;
}

module.exports = { prepare };

if (require.main === module) prepare();
