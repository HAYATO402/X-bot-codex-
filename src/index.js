import http from "node:http";
import { getConfig } from "./config.js";
import {
  getNextMessage,
  loadMessages,
  loadState,
  recordPost,
  saveState
} from "./message-store.js";
import { postWithBrowser } from "./browser-client.js";

const args = new Set(process.argv.slice(2));
const runOnce = args.has("--once");
const dryRun = args.has("--dry-run");

function log(message, meta) {
  const prefix = new Date().toISOString();

  if (meta) {
    console.log(prefix, message, meta);
    return;
  }

  console.log(prefix, message);
}

async function publishNext(config) {
  const messages = loadMessages(config.messageFile);
  const state = loadState(config.stateFile);
  const { index, message } = getNextMessage(messages, state);

  log("Prepared next message", { index, message });

  if (dryRun) {
    const updatedState = recordPost(state, {
      id: "dry-run",
      text: message,
      createdAt: new Date().toISOString(),
      dryRun: true
    });

    saveState(config.stateFile, updatedState);
    log("Dry run completed. State updated without posting.");
    return;
  }

  const response = await postWithBrowser(config, message);

  const updatedState = recordPost(state, {
    id: response.id,
    text: message,
    createdAt: new Date().toISOString(),
    url: response.postedAtUrl
  });

  saveState(config.stateFile, updatedState);
  log("Posted message through browser automation", response);
}

function startHealthServer(config) {
  const server = http.createServer((req, res) => {
    if (req.url !== "/health") {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false }));
      return;
    }

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        ok: true,
        botName: config.botName,
        intervalMinutes: config.updateIntervalMinutes,
        browserProfileDir: config.browserProfileDir
      })
    );
  });

  server.listen(config.port, () => {
    log(`Health check server is listening on port ${config.port}`);
  });

  return server;
}

async function main() {
  const config = getConfig();

  if (runOnce) {
    await publishNext(config);
    return;
  }

  startHealthServer(config);

  await publishNext(config);

  const intervalMs = config.updateIntervalMinutes * 60 * 1000;
  setInterval(() => {
    publishNext(config).catch((error) => {
      console.error(new Date().toISOString(), "Scheduled publish failed", error);
    });
  }, intervalMs);

  log(`Scheduler started. Posting every ${config.updateIntervalMinutes} minutes.`);
}

main().catch((error) => {
  console.error(new Date().toISOString(), "Bot failed to start", error);
  process.exitCode = 1;
});
