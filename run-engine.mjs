import { spawn } from "node:child_process";

// Exit code a signal-killed process reports by convention (128 + SIGKILL), which
// codacy-worker records as the tool running out of memory.
const OUT_OF_MEMORY_EXIT_CODE = 137;

// Signals a Node engine dies of when it runs out of memory: V8 aborts on its heap
// limit (SIGABRT), and the kernel's OOM killer sends SIGKILL.
const OUT_OF_MEMORY_SIGNALS = new Set(["SIGABRT", "SIGKILL"]);

// Runs the engine as a child so a heap crash exits 137, not the 134 of SIGABRT
// that codacy-worker records as a generic tool failure. Same mapping as
// codacy-eslint's engineExitCode.ts.
const engine = spawn(process.execPath, process.argv.slice(2), { stdio: "inherit" });

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => engine.kill(signal));
}

engine.on("exit", (code, signal) => {
  if (code !== null) process.exit(code);
  process.stderr.write(`ESLint engine was killed by ${signal}\n`);
  process.exit(OUT_OF_MEMORY_SIGNALS.has(signal) ? OUT_OF_MEMORY_EXIT_CODE : 1);
});
