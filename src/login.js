import { getConfig } from "./config.js";
import { loginAndPrepareProfile } from "./browser-client.js";

async function main() {
  const config = getConfig();
  await loginAndPrepareProfile(config);
}

main().catch((error) => {
  console.error(new Date().toISOString(), "Login flow failed", error);
  process.exitCode = 1;
});
