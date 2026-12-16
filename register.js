import { register, registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setUncaughtExceptionCaptureCallback } from "node:process";
setUncaughtExceptionCaptureCallback((err) => {
  console.error(err);
  process.exit(1);
});
register("ts-node/esm", pathToFileURL("./"));

const MISSING_PACKAGE_STUB = new URL("./missing-package-stub.cjs", import.meta.url).href;
const stubbedPackages = new Set();

// Like codacy-eslint, lint without a package the repository's config needs but the image doesn't ship.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (!isNotFound(error, specifier) || !isPackage(specifier) || !isRepositoryFile(context.parentURL)) throw error;

      if (!stubbedPackages.has(specifier)) {
        stubbedPackages.add(specifier);
        console.error(`engine: package "${specifier}" is not available, linting without it`);
      }
      return { url: MISSING_PACKAGE_STUB, format: "commonjs", shortCircuit: true };
    }
  }
});

function isNotFound(error, specifier) {
  const missing = /^Cannot find (?:package|module) '([^']+)'/.exec(error?.message ?? "")?.[1];
  return missing === specifier || specifier.startsWith(`${missing}/`);
}

function isPackage(specifier) {
  return !/^(\.|\/|[a-z][\w+.-]*:)/i.test(specifier);
}

function isRepositoryFile(parentURL) {
  return parentURL?.startsWith("file:///src/") && !parentURL.includes("/node_modules/") && existsSync(fileURLToPath(parentURL));
}
