import test from "node:test";
import assert from "node:assert/strict";

import { run } from "../src/cli.js";

function createOutput() {
  return {
    logs: [],
    errors: [],
    log(message) {
      this.logs.push(message);
    },
    error(message) {
      this.errors.push(message);
    }
  };
}

test("CLI prints help", () => {
  const output = createOutput();

  const exitCode = run(["--help"], output);

  assert.equal(exitCode, 0);
  assert.match(output.logs[0], /Usage/);
});

test("CLI requires one password argument", () => {
  const output = createOutput();

  const exitCode = run([], output);

  assert.equal(exitCode, 1);
  assert.match(output.errors[0], /Usage/);
});

test("CLI accepts one password argument", () => {
  const output = createOutput();

  const exitCode = run(["example-password"], output);

  assert.equal(exitCode, 0);
  assert.match(output.logs[0], /Password received/);
});

test("CLI reports a common password as weak", () => {
  const output = createOutput();

  run(["password"], output);

  assert.ok(output.logs.some((l) => /Common password: YES/.test(l)));
  assert.match(output.logs.at(-1), /WEAK/);
});

test("CLI reports a strong password", () => {
  const output = createOutput();

  run(["x7#Lq!9vR2@m"], output);

  assert.ok(output.logs.some((l) => /Rules: all passed/.test(l)));
  assert.ok(output.logs.some((l) => /Entropy: \d+\.\d bits/.test(l)));
  assert.match(output.logs.at(-1), /STRONG/);
});

function verdictOf(password) {
  const output = createOutput();
  run([], output, password);
  return output.logs.at(-1);
}

test("CLI warns when the password is passed as an argument", () => {
  const output = createOutput();
  run(["example-password"], output);
  assert.match(output.errors[0], /command line/);
});

test("CLI accepts a password from stdin/prompt without a warning", () => {
  const output = createOutput();
  assert.equal(run([], output, "x7#Lq!9vR2@m"), 0);
  assert.equal(output.errors.length, 0);
});

test("repetition does not make a password strong", () => {
  assert.match(verdictOf("Aa1!".repeat(60)), /WEAK/);
  assert.match(verdictOf("Aaaaaaa1!"), /WEAK/);
});

test("a long passphrase is not weak", () => {
  assert.match(verdictOf("correct horse battery staple"), /STRONG/);
});

test("huge input prints a capped crack time, not Infinity", () => {
  const output = createOutput();
  run([], output, "x7#Lq!9vR2@m".repeat(1) + Array.from({ length: 400 }, (_, i) => String.fromCharCode(33 + ((i * 7919) % 90))).join(""));
  assert.ok(output.logs.some((l) => /more than 1e\+30 years/.test(l)));
  assert.ok(!output.logs.some((l) => /Infinity/.test(l)));
});

test("piped stdin works end to end", async () => {
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, ["src/cli.js"], { input: "x7#Lq!9vR2@m\n", encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Verdict: STRONG/);
});
