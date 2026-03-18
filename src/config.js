import path from "node:path";
import { loadEnvFile } from "./env.js";

loadEnvFile();

function readNumber(name, fallback) {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }

  const value = Number.parseInt(raw, 10);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }

  return value;
}

function readBoolean(name, fallback) {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }

  return ["1", "true", "yes", "on"].includes(raw.trim().toLowerCase());
}

export function getConfig() {
  return {
    botName: process.env.BOT_NAME || "X Auto Update Bot",
    messageFile: path.resolve(process.env.MESSAGE_FILE || "messages.txt"),
    stateFile: path.resolve(process.env.STATE_FILE || "data/state.json"),
    browserProfileDir: path.resolve(process.env.BROWSER_PROFILE_DIR || "data/edge-profile"),
    updateIntervalMinutes: readNumber("UPDATE_INTERVAL_MINUTES", 60),
    port: readNumber("PORT", 3000),
    browserHeadless: readBoolean("BROWSER_HEADLESS", false)
  };
}
