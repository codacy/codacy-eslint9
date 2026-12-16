import { type Codacyrc, Engine, FileError, ToolResult } from "codacy-seed";
import { TSESLint } from '@typescript-eslint/utils';

import { createEslintConfig } from "codacy/src/configCreator.ts";
import { convertResults } from "codacy/src/convertResults.ts";
import { DEBUG, debug } from "lib/utils/logging.ts";
import { toolName } from "lib/utils/metadata.ts";

export const engineImpl: Engine = async function (
  codacyrc?: Codacyrc
): Promise<ToolResult[]> {

  if (!codacyrc || codacyrc.tools?.[0]?.name !== toolName) {
    throw new Error("codacyrc is not defined");
  }

  const srcDirPath = "/src";
  const [options, files] = await createEslintConfig(
    srcDirPath,
    codacyrc
  );

  const results = await lintTurningOffMissingRules(options, (eslint) => lintFiles(eslint, files));

  return results.map((r) => r.relativeTo(srcDirPath));
}

export async function lintTurningOffMissingRules (
  options: TSESLint.FlatESLint.ESLintOptions,
  lint: (eslint: TSESLint.FlatESLint) => Promise<ToolResult[]>
): Promise<ToolResult[]> {
  const rulesTurnedOff: Record<string, "off"> = {};
  for (;;) {
    try {
      const overrideConfig = Object.keys(rulesTurnedOff).length
        ? [...[options.overrideConfig ?? []].flat(), { rules: rulesTurnedOff }]
        : options.overrideConfig;
      return await lint(new TSESLint.FlatESLint({ ...options, overrideConfig }));
    } catch (error) {
      const missingRule = missingRuleOf(error);
      if (typeof options.overrideConfigFile !== "string" || !missingRule || rulesTurnedOff[missingRule]) throw error;

      console.error(`engine: rule "${missingRule}" is not available, linting without it`);
      rulesTurnedOff[missingRule] = "off";
    }
  }
}

function missingRuleOf (error: unknown): string | undefined {
  if (!(error instanceof Error)) return undefined;
  return /Key "rules": Key "([^"]+)": (?:Could not find |Rule "[^"]+" was removed)/.exec(error.message)?.[1];
}

async function lintFiles (eslint: TSESLint.FlatESLint, files: string[]): Promise<ToolResult[]> {
  try {
    return await lintAndConvert(eslint, files);
  } catch (error) {
    // Check if there are any glob patterns in the files array
    if (files.some((file) => /\*|\?|\[/.test(file)) || !crashedFileOf(error)) throw error;

    debug(`engine: a rule crashed, linting ${files.length} files one by one`);
    const results: ToolResult[] = [];
    const crashes: FileError[] = [];
    for (const file of files) {
      const fileResults = await lintSingleFile(eslint, file);
      if (fileResults instanceof FileError) {
        crashes.push(fileResults);
      } else {
        results.push(...fileResults);
      }
    }
    return [...results, ...crashes];
  }
}

async function lintSingleFile (eslint: TSESLint.FlatESLint, file: string): Promise<ToolResult[] | FileError> {
  try {
    return await lintAndConvert(eslint, [file]);
  } catch (error) {
    const crashedFile = crashedFileOf(error);
    if (!crashedFile) throw error;

    const { message } = error as Error;
    console.error(`engine: skipping "${crashedFile}" after a rule crashed: ${message}`);
    return new FileError(crashedFile, message);
  }
}

function crashedFileOf (error: unknown): string | undefined {
  if (!(error instanceof Error) || !(error as { ruleId?: string }).ruleId) return undefined;
  return /^Occurred while linting (.+?)(?::\d+)?$/m.exec(error.message)?.[1];
}

async function lintAndConvert (eslint: TSESLint.FlatESLint, files: string[]): Promise<ToolResult[]> {
  const lintResults = await eslint.lintFiles(files);
  await debugAndCountLintIssues(lintResults);
  return convertResults(lintResults);
}

async function debugAndCountLintIssues (lintResults: TSESLint.FlatESLint.LintResult[]): Promise<void> {
  if (!DEBUG) return;
  let nIssues = 0;
  for await (const lintResult of lintResults) {
    nIssues += lintResult.messages.length;
  }

}
