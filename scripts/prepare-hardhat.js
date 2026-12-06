/**
 * Stage Solidity sources for Hardhat.
 *
 * The canonical contracts are plain `.sol` files under contracts/, shared by
 * Foundry and Solhint. Hardhat compiles from `hardhat-contracts/` instead of
 * `contracts/` so we can inject a small import file that pulls ERC1967Proxy
 * into the compilation set (the deploy script needs that artifact). Without
 * the import file, Hardhat would never compile the proxy because nothing
 * imports it from a source file.
 *
 * `hardhat-contracts/` is regenerated on every config load and git-ignored.
 * Never edit the generated copies.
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
    else if (entry.isFile() && entry.name.endsWith(".sol")) out.push(full);
  }
  return out;
}

function prepare() {
  if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  const files = walk(SRC);
  if (files.length === 0) {
    throw new Error("prepare-hardhat: no .sol files found under contracts/");
  }

  for (const file of files) {
    const rel = path.relative(SRC, file);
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

  console.log(`prepare-hardhat: staged ${files.length} contracts into hardhat-contracts/`);
  return files.length;
}

module.exports = { prepare };

if (require.main === module) prepare();
