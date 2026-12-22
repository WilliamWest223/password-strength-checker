/**
 * Read a password without putting it on the command line (so it stays out of
 * shell history and `ps`). On a terminal the input is not echoed; when stdin is
 * piped, the first line is used.
 */

export function readPassword(input = process.stdin, prompt = "Password: ", promptStream = process.stderr) {
  if (input.isTTY) return readHidden(input, prompt, promptStream);
  return new Promise((resolve, reject) => {
    let data = "";
    input.setEncoding("utf8");
    input.on("data", (chunk) => (data += chunk));
    input.on("end", () => resolve(data.split(/\r?\n/)[0]));
    input.on("error", reject);
  });
}

function readHidden(input, prompt, promptStream) {
  return new Promise((resolve, reject) => {
    promptStream.write(prompt);
    let value = "";
    input.setRawMode(true);
    input.resume();
    input.setEncoding("utf8");
    const finish = (fn, arg) => {
      input.setRawMode(false);
      input.pause();
      input.removeListener("data", onData);
      promptStream.write("\n");
      fn(arg);
    };
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n" || ch === "\u0004") return finish(resolve, value);
        if (ch === "\u0003") return finish(reject, new Error("Cancelled"));
        if (ch === "\u007f" || ch === "\b") value = Array.from(value).slice(0, -1).join("");
        else value += ch;
      }
    };
    input.on("data", onData);
  });
}
