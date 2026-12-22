# Password Strength Checker

Command-line password strength checker for the CSCE 201 project.

## Roadmap

- [x] Rules check, entropy in bits, and CLI
- [x] Common-password list check and crack-time estimate at 10¹⁰ guesses/second
- [x] Tests, README completion, and GitHub publication

## Project layout

```text
src/
  cli.js                         # Command-line entry point
  checks/
    rules.js                     # Password rule checks
    entropy.js                   # Entropy calculation
    commonPasswords.js           # Common-password list lookup
    crackTime.js                 # Crack-time estimate
tests/
  checks/                        # Unit-test suites by domain
  cli.test.js                    # CLI integration tests
data/
  common-passwords.txt           # Input data for the common-password check
```

## Development

Requires Node.js 20 or newer.

```sh
npm test
npm start                       # prompts for the password (hidden input)
printf '%s\n' 'MyP@ssw0rd' | npm start --silent   # or pipe it in
```

## How it works

- **Rules**: at least 8 characters, upper + lower case, a digit, a special character, no whitespace.
- **Entropy**: `length * log2(pool)` is shown as a naive upper bound, where the pool is the sum of character classes used
  (lowercase 26, uppercase 26, digits 10, symbols 33).
- **Effective entropy** (used for the verdict and crack time): the naive figure minus credit for repeated
  units, runs and sequences (`Aa1!` x60 is about 32 bits, not 1,500), counted in code points.
- **Verdict**: WEAK if common, shorter than 8 characters, or under 50 bits; MODERATE under 70 bits; else STRONG.
  Composition rules are advisory, so a long passphrase can be STRONG.
- **Common passwords**: case-insensitive lookup in `data/common-passwords.txt` (`#` lines are comments).
- **Crack time**: worst-case brute force, `2^entropy / 10^10` seconds. Common passwords count as instant. Output is capped at "more than 1e+30 years".
- **Input**: the password is read from a hidden prompt or stdin, not argv. A password passed as an argument still
  works but prints a warning, since it lands in shell history and `ps`.

Example:

```text
$ npm start   # then type x7#Lq!9vR2@m at the hidden prompt
Password received.
Rules: all passed
Common password: no
Entropy: 78.8 bits (naive upper bound: 78.8)
Crack time at 1e+10 guesses/s: 1.71e+6 years
Verdict: STRONG
```
