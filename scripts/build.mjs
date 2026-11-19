#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { stdin, stdout } from "node:process";

const root = fileURLToPath(new URL("../", import.meta.url));
const dryRun = process.argv.includes("--dry-run");
const colorsEnabled = Boolean(stdout.isTTY) && !process.env.NO_COLOR;

function style(code, value) {
  return colorsEnabled ? `\u001B[${code}m${value}\u001B[0m` : value;
}

const colors = {
  title: (value) => style("1;36", value),
  heading: (value) => style("1;34", value),
  option: (value) => style("33", value),
  prompt: (value) => style("1;32", value),
  value: (value) => style("36", value),
  success: (value) => style("1;32", value),
  warning: (value) => style("1;33", value),
  error: (value) => style("1;31", value),
  dim: (value) => style("2", value),
};

const environments = [
  { label: "production — API de produção", value: "prod" },
  { label: "preview — API de demonstração", value: "demo" },
  { label: "development — API de desenvolvimento", value: "dev" },
];

const platforms = [
  { label: "Android", value: "android" },
  { label: "iOS", value: "ios" },
  { label: "Android + iOS", value: "all" },
];

const androidArtifacts = [
  { label: "AAB — Google Play", value: "aab" },
  { label: "APK — instalação direta", value: "apk" },
  { label: "AAB + APK", value: "all" },
];

const semanticVersionKinds = [
  { label: "patch — correção compatível", value: "patch" },
  { label: "minor — nova funcionalidade compatível", value: "minor" },
  { label: "major — mudança incompatível", value: "major" },
];

const readline = createInterface({ input: stdin, output: stdout });

async function select(message, options) {
  while (true) {
    console.log(`\n${colors.heading(`⚙️  ${message}`)}`);
    options.forEach((option, index) => {
      console.log(`  ${colors.option(`${index + 1}.`)} ${option.label}`);
    });

    const answer = await readline.question(colors.prompt("👉 Escolha: "));
    const selected = options[Number(answer) - 1];

    if (selected) return selected;

    console.log(colors.warning("⚠️  Opção inválida."));
  }
}

async function confirm(message) {
  const answer = await readline.question(
    colors.prompt(`👉 ${message} [s/N]: `),
  );
  return ["s", "sim", "y", "yes"].includes(answer.trim().toLowerCase());
}

function run(command, args, { cwd = root, env } = {}) {
  const result = spawnSync(command, args, {
    cwd,
    env,
    stdio: "inherit",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function includesPlatform(selectedPlatform, platform) {
  return selectedPlatform === platform || selectedPlatform === "all";
}

function versionKindsFor(selectedPlatform) {
  return [
    ...semanticVersionKinds,
    ...(includesPlatform(selectedPlatform, "android")
      ? [
          {
            label: "manter versão — incrementar apenas o build Android",
            value: "build",
          },
        ]
      : []),
    { label: "manter versão e build — não alterar", value: "none" },
  ];
}

function createArchivePath() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}.${pad(now.getMinutes())}.${pad(now.getSeconds())}`;
  const directory = path.join(
    homedir(),
    "Library",
    "Developer",
    "Xcode",
    "Archives",
    date,
  );

  mkdirSync(directory, { recursive: true });
  return path.join(directory, `rntemplate ${date}, ${time}.xcarchive`);
}

function androidTasks(artifact) {
  if (artifact === "apk") return ["assembleRelease"];
  if (artifact === "aab") return ["bundleRelease"];
  return ["assembleRelease", "bundleRelease"];
}

function androidOutputs(artifact) {
  const outputs = [];

  if (artifact === "apk" || artifact === "all") {
    outputs.push("android/app/build/outputs/apk/release/");
  }

  if (artifact === "aab" || artifact === "all") {
    outputs.push("android/app/build/outputs/bundle/release/app-release.aab");
  }

  return outputs;
}

console.log(colors.title("🚀 Build local — rn-template"));

let environment;
let platform;
let androidArtifact;
let versionKind;
let shouldContinue;

try {
  environment = await select("Qual ambiente deseja usar?", environments);
  platform = await select("Qual plataforma deseja gerar?", platforms);

  if (includesPlatform(platform.value, "android")) {
    androidArtifact = await select(
      "Qual artefato Android deseja gerar?",
      androidArtifacts,
    );
  }

  versionKind = await select(
    "Como deseja versionar este build?",
    versionKindsFor(platform.value),
  );

  const outputs = [
    ...(androidArtifact ? androidOutputs(androidArtifact.value) : []),
    ...(includesPlatform(platform.value, "ios")
      ? ["Xcode Organizer — pronto para Distribute App"]
      : []),
  ];

  console.log(
    [
      "",
      colors.heading("📋 Resumo do build"),
      `  🌐 Ambiente: ${colors.value(environment.label)}`,
      `  📱 Plataforma: ${colors.value(platform.label)}`,
      ...(androidArtifact
        ? [`  🤖 Android: ${colors.value(androidArtifact.label)}`]
        : []),
      `  🏷️  Versão: ${colors.value(versionKind.label)}`,
      "  📦 Saídas:",
      ...outputs.map((output) => `     ${colors.dim(output)}`),
      "",
    ].join("\n"),
  );

  shouldContinue = await confirm(
    dryRun ? "Validar estas opções?" : "Gerar o release?",
  );
} finally {
  readline.close();
}

if (!shouldContinue) {
  console.log(colors.warning("🛑 Build cancelado."));
  process.exit(0);
}

if (dryRun) {
  console.log(colors.success("✅ Opções válidas."));
  console.log(
    colors.dim("Nenhum arquivo foi alterado e nenhum build foi iniciado."),
  );
  process.exit(0);
}

if (includesPlatform(platform.value, "ios") && process.platform !== "darwin") {
  console.error(
    colors.error("❌ O Archive do iOS precisa ser gerado no macOS."),
  );
  process.exit(1);
}

const releaseKeystore = path.join(root, "android", "app", "release.keystore");

if (
  includesPlatform(platform.value, "android") &&
  !existsSync(releaseKeystore)
) {
  console.error(
    colors.error(`❌ Keystore de release não encontrado: ${releaseKeystore}`),
  );
  process.exit(1);
}

const buildEnvironment = {
  ...process.env,
  EXPO_PUBLIC_MODE: environment.value,
};

console.log(colors.heading("\n🧹 1/3 Formatando e validando o projeto..."));
run("bun", ["run", "check"], { env: buildEnvironment });

console.log(colors.heading("\n🏷️  2/3 Verificando o versionamento..."));
run(
  "node",
  ["scripts/version.mjs", versionKind.value, "--platform", platform.value],
  { env: buildEnvironment },
);

console.log(colors.heading("\n📦 3/3 Gerando os artefatos..."));

if (androidArtifact) {
  run("./gradlew", androidTasks(androidArtifact.value), {
    cwd: path.join(root, "android"),
    env: buildEnvironment,
  });

  if (process.platform === "darwin") {
    for (const output of androidOutputs(androidArtifact.value)) {
      const resolvedOutput = path.resolve(root, output);
      const openArguments = output.endsWith("/")
        ? [resolvedOutput]
        : ["-R", resolvedOutput];

      run("open", openArguments, { env: buildEnvironment });
    }
  }
}

if (includesPlatform(platform.value, "ios")) {
  const archivePath = createArchivePath();

  run(
    "xcodebuild",
    [
      "archive",
      "-workspace",
      "ios/rntemplate.xcworkspace",
      "-scheme",
      "rntemplate",
      "-configuration",
      "Release",
      "-destination",
      "generic/platform=iOS",
      "-archivePath",
      archivePath,
      "-allowProvisioningUpdates",
    ],
    { env: buildEnvironment },
  );

  run("open", ["-a", "Xcode", archivePath], { env: buildEnvironment });
}

console.log(colors.success("\n🎉 Release gerado com sucesso!"));
