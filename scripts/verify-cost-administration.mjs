
import { spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(
  new URL("../", import.meta.url)
);

const includeBuild =
  process.argv.includes("--build");

const supportedArguments = new Set([
  "--build",
]);

const unsupportedArguments = process.argv
  .slice(2)
  .filter(
    (argument) =>
      !supportedArguments.has(argument)
  );

if (unsupportedArguments.length > 0) {
  console.error(
    "Unsupported arguments:",
    unsupportedArguments.join(", ")
  );

  process.exit(1);
}

const requiredFiles = [
  "package.json",
  "package-lock.json",

  "src/app/admin/layout.js",

  "src/app/admin/_components/admin-navigation-config.js",
  "src/app/admin/_components/admin-icon.js",
  "src/app/admin/_components/admin-navigation.js",
  "src/app/admin/_components/admin-shell.js",

  "src/app/admin/inventory/costs/actions.js",
  "src/app/admin/inventory/costs/cost-form.js",
  "src/app/admin/inventory/costs/cost-filters.js",
  "src/app/admin/inventory/costs/formatters.js",
  "src/app/admin/inventory/costs/queries.js",
  "src/app/admin/inventory/costs/page.js",
  "src/app/admin/inventory/costs/loading.js",
  "src/app/admin/inventory/costs/error.js",

  "src/app/admin/inventory/costs/[variantId]/queries.js",
  "src/app/admin/inventory/costs/[variantId]/page.js",
  "src/app/admin/inventory/costs/[variantId]/loading.js",
  "src/app/admin/inventory/costs/[variantId]/not-found.js",

  "tests/cost-administration.test.mjs",

  "docs/cost-administration.md",
  "docs/administrative-navigation.md",
  "docs/development-checkpoint.md",

  "scripts/verify-cost-administration.mjs",
];

const results = [];

function printHeading(title) {
  console.log(
    "\n========================================"
  );

  console.log(title);

  console.log(
    "========================================"
  );
}

function recordResult(label, passed) {
  results.push({
    label,
    passed,
  });

  console.log(
    `${passed ? "[PASS]" : "[FAIL]"} ${label}`
  );
}

function verifyRequiredFiles() {
  printHeading(
    "1. Required project files"
  );

  let failures = 0;

  for (const relativePath of requiredFiles) {
    try {
      const absolutePath = resolve(
        projectRoot,
        relativePath
      );

      const information = statSync(
        absolutePath
      );

      if (
        !information.isFile() ||
        information.size === 0
      ) {
        console.error(
          `[FAIL] Empty or invalid file: ${relativePath}`
        );

        failures += 1;

        continue;
      }

      console.log(
        `[OK] ${relativePath}`
      );
    } catch {
      console.error(
        `[FAIL] Missing file: ${relativePath}`
      );

      failures += 1;
    }
  }

  recordResult(
    "Required project files",
    failures === 0
  );

  return failures === 0;
}

function runCommand(
  label,
  executable,
  argumentsList
) {
  printHeading(label);

  console.log(
    `${executable} ${argumentsList.join(" ")}\n`
  );

  const result = spawnSync(
    executable,
    argumentsList,
    {
      cwd: projectRoot,
      stdio: "inherit",
      shell: false,
      env: process.env,
    }
  );

  const passed =
    !result.error &&
    result.status === 0;

  if (result.error) {
    console.error(
      "Unable to execute command:",
      result.error.message
    );
  }

  if (result.signal) {
    console.error(
      "Command terminated by signal:",
      result.signal
    );
  }

  recordResult(label, passed);

  return passed;
}

function runLocalNodeTool(
  label,
  relativePath,
  argumentsList
) {
  return runCommand(
    label,
    process.execPath,
    [
      resolve(projectRoot, relativePath),
      ...argumentsList,
    ]
  );
}

printHeading(
  "MCTELL CUSTOMS — PHASE 6D.4B VERIFICATION"
);

console.log(
  `Project: ${projectRoot}`
);

console.log(
  `Node.js: ${process.version}`
);

console.log(
  `Production build: ${
    includeBuild ? "Included" : "Not requested"
  }`
);

const filesValid =
  verifyRequiredFiles();

if (filesValid) {
  runCommand(
    "2. Automated financial regression tests",
    process.execPath,
    [
      "--test",
      "tests/cost-administration.test.mjs",
    ]
  );

  runLocalNodeTool(
    "3. Full project ESLint",
    "node_modules/eslint/bin/eslint.js",
    ["."]
  );

  runCommand(
    "4. Git working-tree formatting",
    "git",
    ["diff", "--check"]
  );

  runCommand(
    "5. Git staged formatting",
    "git",
    ["diff", "--cached", "--check"]
  );

  if (includeBuild) {
    const previousChecksPassed =
      results.every(
        (result) => result.passed
      );

    if (previousChecksPassed) {
      runLocalNodeTool(
        "6. Production build",
        "node_modules/next/dist/bin/next",
        ["build"]
      );
    } else {
      console.log(
        "\nProduction build skipped because a previous check failed."
      );
    }
  }
} else {
  console.error(
    "\nRemaining checks skipped because required files are missing."
  );
}

printHeading(
  "FINAL VERIFICATION SUMMARY"
);

for (const result of results) {
  console.log(
    `${result.passed ? "[PASS]" : "[FAIL]"} ${result.label}`
  );
}

const passedCount = results.filter(
  (result) => result.passed
).length;

const failedCount = results.filter(
  (result) => !result.passed
).length;

console.log(
  `\nPassed checks: ${passedCount}`
);

console.log(
  `Failed checks: ${failedCount}`
);

if (failedCount > 0) {
  console.error(
    "\nVerification failed. Resolve all reported issues."
  );

  process.exitCode = 1;
} else {
  console.log(
    "\nAll requested automated checks passed."
  );

  console.log(
    "Database and browser verification are separate requirements."
  );

  process.exitCode = 0;
}
