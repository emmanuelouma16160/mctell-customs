
import {
  readFileSync,
  existsSync,
  statSync,
} from "node:fs";

import { resolve } from "node:path";

import {
  fileURLToPath,
} from "node:url";

const projectRoot = fileURLToPath(
  new URL("../", import.meta.url)
);

const filesToInspect = [
  {
    label: "Root application layout",
    path: "src/app/layout.js",
  },

  {
    label: "Current homepage",
    path: "src/app/page.js",
  },

  {
    label: "Global stylesheet",
    path: "src/app/globals.css",
  },

  {
    label: "Next.js configuration",
    path: "next.config.mjs",
  },

  {
    label: "Administrative layout",
    path: "src/app/admin/layout.js",
  },

  {
    label: "Supabase server client",
    path: "src/lib/supabase/server.js",
  },

  {
    label: "Staff authorization helper",
    path: "src/lib/auth/require-staff.js",
  },
];

function printHeading(title) {
  console.log(
    "\n========================================"
  );

  console.log(title);

  console.log(
    "========================================"
  );
}

function inspectFile(file) {
  printHeading(file.label);

  console.log(
    `Path: ${file.path}`
  );

  const absolutePath = resolve(
    projectRoot,
    file.path
  );

  if (!existsSync(absolutePath)) {
    console.log(
      "Status: NOT FOUND"
    );

    return {
      path: file.path,
      exists: false,
      size: 0,
    };
  }

  const information = statSync(
    absolutePath
  );

  if (!information.isFile()) {
    console.log(
      "Status: NOT A FILE"
    );

    return {
      path: file.path,
      exists: false,
      size: 0,
    };
  }

  const source = readFileSync(
    absolutePath,
    "utf8"
  );

  const lines = source
    .split(/\r?\n/)
    .length;

  const hasDefaultExport =
    /\bexport\s+default\b/.test(
      source
    );

  const isClientComponent =
    /^\s*["']use client["']/m.test(
      source
    );

  console.log(
    "Status: FOUND"
  );

  console.log(
    `File size: ${information.size} bytes`
  );

  console.log(
    `Total lines: ${lines}`
  );

  console.log(
    `Default export: ${
      hasDefaultExport ? "Yes" : "No"
    }`
  );

  console.log(
    `Client directive: ${
      isClientComponent ? "Yes" : "No"
    }`
  );

  return {
    path: file.path,
    exists: true,
    size: information.size,
  };
}

printHeading(
  "MCTELL CUSTOMS — STOREFRONT PREFLIGHT"
);

console.log(
  `Project root: ${projectRoot}`
);

console.log(
  `Node.js: ${process.version}`
);

const results = filesToInspect.map(
  inspectFile
);

printHeading(
  "Installed project configuration"
);

try {
  const packagePath = resolve(
    projectRoot,
    "package.json"
  );

  const packageJson = JSON.parse(
    readFileSync(
      packagePath,
      "utf8"
    )
  );

  console.log(
    `Project: ${
      packageJson.name || "Unavailable"
    }`
  );

  console.log(
    `Version: ${
      packageJson.version || "Unavailable"
    }`
  );

  const dependencies = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };

  const relevantPackages = [
    "next",
    "react",
    "react-dom",
    "tailwindcss",
    "@supabase/supabase-js",
    "@supabase/ssr",
    "cloudinary",
    "next-cloudinary",
    "zod",
  ];

  for (
    const packageName
    of relevantPackages
  ) {
    console.log(
      `${packageName}: ${
        dependencies[packageName] ||
        "Not directly declared"
      }`
    );
  }
} catch (error) {
  console.error(
    "Unable to inspect package.json:",
    error.message
  );

  process.exitCode = 1;
}

printHeading(
  "STOREFRONT PREFLIGHT SUMMARY"
);

const found = results.filter(
  (result) =>
    result.exists &&
    result.size > 0
);

const missing = results.filter(
  (result) =>
    !result.exists ||
    result.size === 0
);

console.log(
  `Expected files: ${results.length}`
);

console.log(
  `Existing nonempty files: ${found.length}`
);

console.log(
  `Missing or empty files: ${missing.length}`
);

if (missing.length > 0) {
  console.log(
    "\nFiles requiring review:"
  );

  for (const result of missing) {
    console.log(
      `- ${result.path}`
    );
  }

  process.exitCode = 1;
} else {
  console.log(
    "\nStorefront preflight file checks passed."
  );
}

console.log(
  "\nNo environment secrets or source file contents were printed."
);

console.log(
  "No application files or database records were modified."
);
