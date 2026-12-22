#!/usr/bin/env node

/**
 * CLI entry point: runs every check and prints a strength report.
 */

import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { checkRules } from "./checks/rules.js";
import { calculateEntropy, effectiveEntropy } from "./checks/entropy.js";
import { readPassword } from "./readPassword.js";
import { isCommonPassword, loadPasswordList } from "./checks/commonPasswords.js";
import { crackSecondsFromBits, formatDuration, GUESSES_PER_SECOND } from "./checks/crackTime.js";

const USAGE = "Usage: password-strength   (reads the password from a hidden prompt, or from stdin when piped)";

// Verdict thresholds, in bits of effective entropy.
export const MODERATE_BITS = 50;
export const STRONG_BITS = 70;

export function verdictFor({ length, common, bits }) {
  if (common || length < 8 || bits < MODERATE_BITS) return "WEAK";
  return bits < STRONG_BITS ? "MODERATE" : "STRONG";
}

export function run(args = process.argv.slice(2), output = console, stdinPassword) {
  if (args.includes("--help") || args.includes("-h")) {
    output.log(USAGE);
    output.log("");
    output.log("Check the strength of a password.");
    output.log("A password given as an argument is accepted but discouraged: it is visible in");
    output.log("shell history and process listings.");
    return 0;
  }

  let password;
  if (args.length === 1 && args[0].length > 0) {
    password = args[0];
    output.error("Warning: a password on the command line is visible in shell history and `ps`. Run without arguments to be prompted instead.");
  } else if (args.length === 0 && stdinPassword) {
    password = stdinPassword;
  } else {
    output.error(USAGE);
    return 1;
  }

  output.log("Password received.");

  try {
    checkRules(password);
    output.log("Rules: all passed");
  } catch (err) {
    output.log(`Rules: FAILED - ${err.message} (advisory; the verdict is entropy-based)`);
  }

  const common = isCommonPassword(password, loadPasswordList());
  output.log(`Common password: ${common ? "YES - found in common-password list" : "no"}`);

  const bits = effectiveEntropy(password);
  output.log(`Entropy: ${bits.toFixed(1)} bits (naive upper bound: ${calculateEntropy(password).toFixed(1)})`);

  const seconds = common ? 0 : crackSecondsFromBits(bits);
  output.log(`Crack time at ${GUESSES_PER_SECOND.toExponential(0)} guesses/s: ${formatDuration(seconds)}`);

  output.log(`Verdict: ${verdictFor({ length: Array.from(password).length, common, bits })}`);
  return 0;
}

const entry = process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href;
if (import.meta.url === entry) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    readPassword().then(
      (pw) => { process.exitCode = run(args, console, pw); },
      (err) => { console.error(err.message); process.exitCode = 1; },
    );
  } else {
    process.exitCode = run(args);
  }
}
