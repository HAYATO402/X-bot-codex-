import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { chromium } from "playwright";

function ensureParentDirectory(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

async function waitForEnter(promptText) {
  const rl = readline.createInterface({ input, output });

  try {
    await rl.question(promptText);
  } finally {
    rl.close();
  }
}

function getComposeBox(page) {
  return page.locator('[data-testid="tweetTextarea_0"], div[role="textbox"]').first();
}

function getTweetButton(page) {
  return page.locator('[data-testid="tweetButtonInline"], [data-testid="tweetButton"]').first();
}

async function launchPersistentContext(config) {
  ensureParentDirectory(config.browserProfileDir);

  return chromium.launchPersistentContext(config.browserProfileDir, {
    channel: "msedge",
    headless: config.browserHeadless,
    viewport: { width: 1280, height: 900 },
    args: [
      "--disable-blink-features=AutomationControlled"
    ]
  });
}

export async function loginAndPrepareProfile(config) {
  const context = await launchPersistentContext({ ...config, browserHeadless: false });

  try {
    const page = context.pages()[0] ?? (await context.newPage());
    await page.goto("https://x.com/home", { waitUntil: "domcontentloaded" });

    console.log("Edge が開きました。必要ならこのウィンドウで X に手動ログインしてください。");
    console.log("ログイン後にホーム画面が見えたら、このターミナルで Enter を押します。\n");

    await waitForEnter("ログイン完了後に Enter を押してください: ");

    await page.goto("https://x.com/home", { waitUntil: "domcontentloaded" });
    await getComposeBox(page).waitFor({ timeout: 30000 });

    console.log(`ログイン用プロフィールを保存しました: ${config.browserProfileDir}`);
  } finally {
    await context.close();
  }
}

export async function postWithBrowser(config, text) {
  if (!fs.existsSync(config.browserProfileDir)) {
    throw new Error(`Browser profile not found. Run npm run login first: ${config.browserProfileDir}`);
  }

  const context = await launchPersistentContext(config);

  try {
    const page = context.pages()[0] ?? (await context.newPage());
    await page.goto("https://x.com/compose/post", { waitUntil: "domcontentloaded" });

    const composeBox = getComposeBox(page);
    await composeBox.waitFor({ timeout: 30000 });
    await composeBox.click();
    await composeBox.fill(text);

    const tweetButton = getTweetButton(page);
    await tweetButton.waitFor({ timeout: 30000 });
    await tweetButton.click();

    await page.waitForTimeout(5000);

    return {
      id: `browser-${Date.now()}`,
      postedAtUrl: page.url()
    };
  } finally {
    await context.close();
  }
}
