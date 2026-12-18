import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

// Exercise direct startup without binding a port or reading real chat history.
function startAs(version) {
  return spawnSync(process.execPath, ["--input-type=module", "-e", `
    import http from "node:http";
    import fs from "node:fs/promises";
    Object.defineProperty(process.versions, "node", { value: ${JSON.stringify(version)} });
    fs.mkdir = async () => {};
    fs.readdir = async () => [];
    fs.readFile = async () => "{}";
    http.Server.prototype.listen = () => console.log("listen");
    await import("./server.js");
  `], { cwd: new URL(".", import.meta.url), encoding: "utf8", timeout: 5000 });
}

for (const version of ["26.0.0", "26.9.9", "26.15.0", "26.15.1-rc.1", "27.0.0-alpha.0.3.0"]) {
  test(`refuses Node ${version} before listen`, () => {
    const result = startAs(version);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, /CVE-2026-143945/);
    assert.doesNotMatch(result.stdout, /listen/);
  });
}

for (const version of ["22.0.0", "24.0.0", "26.15.1", "26.16.0", "27.0.0-alpha.0.4.0", "27.0.0-alpha.0.10.0", "27.0.0"]) {
  test(`allows Node ${version}`, () => {
    const result = startAs(version);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /listen/);
  });
}
