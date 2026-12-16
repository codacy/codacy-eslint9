"use strict";

// An empty, iterable object, so as a config it adds nothing and as a plugin it has no rules.

const ABSENT = new Set([
  "then", "__esModule",
  "basePath", "files", "ignores", "name", "language", "languageOptions", "linterOptions", "plugins", "processor", "settings"
]);
const EMPTY_TABLES = new Set(["rules", "processors", "languages", "environments"]);

function missingPackageStub() {
  return new Proxy({}, {
    get(target, key) {
      if (key === Symbol.iterator) return () => [][Symbol.iterator]();
      if (typeof key === "symbol" || ABSENT.has(key)) return undefined;
      if (EMPTY_TABLES.has(key)) return {};
      return missingPackageStub();
    }
  });
}

module.exports = missingPackageStub();
