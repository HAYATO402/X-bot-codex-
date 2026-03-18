import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const cwd = process.cwd();
const envPath = path.join(cwd, ".env");
const dataDir = path.join(cwd, "data");
const messageFile = path.join(cwd, "messages.txt");

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const content = fs.readFileSync(filePath, "utf8");
  const result = {};

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    result[key] = value;
  }

  return result;
}

function escapeEnvValue(value) {
  return String(value ?? "").replace(/\r?\n/g, " ").trim();
}

async function ask(rl, label, currentValue, fallback = "") {
  const currentText = currentValue ? ` [current: ${currentValue}]` : fallback ? ` [default: ${fallback}]` : "";
  const answer = await rl.question(`${label}${currentText}: `);
  const trimmed = answer.trim();

  if (trimmed) {
    return trimmed;
  }

  if (currentValue) {
    return currentValue;
  }

  return fallback;
}

async function main() {
  console.log("X browser bot setup wizard");
  console.log("ブラウザ自動投稿用のローカル設定を作成します。\n");

  const existing = parseEnvFile(envPath);
  const rl = readline.createInterface({ input, output });

  try {
    const config = {
      BOT_NAME: await ask(rl, "BOT_NAME", existing.BOT_NAME, "Ha2w3w Bot"),
      MESSAGE_FILE: await ask(rl, "MESSAGE_FILE", existing.MESSAGE_FILE, "messages.txt"),
      STATE_FILE: await ask(rl, "STATE_FILE", existing.STATE_FILE, "data/state.json"),
      UPDATE_INTERVAL_MINUTES: await ask(rl, "UPDATE_INTERVAL_MINUTES", existing.UPDATE_INTERVAL_MINUTES, "60"),
      PORT: await ask(rl, "PORT", existing.PORT, "3000"),
      BROWSER_HEADLESS: await ask(rl, "BROWSER_HEADLESS", existing.BROWSER_HEADLESS, "false"),
      BROWSER_PROFILE_DIR: await ask(rl, "BROWSER_PROFILE_DIR", existing.BROWSER_PROFILE_DIR, "data/edge-profile")
    };

    const envContent = `${Object.entries(config)
      .map(([key, value]) => `${key}=${escapeEnvValue(value)}`)
      .join("\n")}\n`;

    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(envPath, envContent, "utf8");

    if (!fs.existsSync(messageFile)) {
      fs.writeFileSync(
        messageFile,
        "おはようございます。今日もこつこつ進めていきます。\n作業ログを更新しました。小さくても前進です。\n",
        "utf8"
      );
    }

    console.log("\nセットアップが完了しました。");
    console.log(`- .env を作成: ${envPath}`);
    console.log(`- data フォルダを確認: ${dataDir}`);
    console.log("- 次は `npm run login` で X にログインしてください");
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error("セットアップに失敗しました", error);
  process.exitCode = 1;
});
