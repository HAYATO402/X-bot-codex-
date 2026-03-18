import fs from "node:fs";
import path from "node:path";

function ensureParentDirectory(filePath) {
  const directory = path.dirname(filePath);
  fs.mkdirSync(directory, { recursive: true });
}

export function loadMessages(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Message file not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, "utf8");
  const messages = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (messages.length === 0) {
    throw new Error(`No messages found in: ${filePath}`);
  }

  return messages;
}

export function loadState(filePath) {
  if (!fs.existsSync(filePath)) {
    return {
      nextIndex: 0,
      posts: []
    };
  }

  const raw = fs.readFileSync(filePath, "utf8");

  try {
    const parsed = JSON.parse(raw);
    return {
      nextIndex: Number.isInteger(parsed.nextIndex) ? parsed.nextIndex : 0,
      posts: Array.isArray(parsed.posts) ? parsed.posts : []
    };
  } catch {
    throw new Error(`State file is not valid JSON: ${filePath}`);
  }
}

export function saveState(filePath, state) {
  ensureParentDirectory(filePath);
  fs.writeFileSync(filePath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

export function getNextMessage(messages, state) {
  const index = state.nextIndex % messages.length;

  return {
    index,
    message: messages[index]
  };
}

export function recordPost(state, post) {
  const updatedPosts = [...state.posts, post].slice(-50);

  return {
    nextIndex: state.nextIndex + 1,
    posts: updatedPosts
  };
}
