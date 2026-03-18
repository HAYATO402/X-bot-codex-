import crypto from "node:crypto";

function percentEncode(value) {
  return encodeURIComponent(value)
    .replace(/!/g, "%21")
    .replace(/\*/g, "%2A")
    .replace(/'/g, "%27")
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29");
}

function createNonce() {
  return crypto.randomBytes(16).toString("hex");
}

function createTimestamp() {
  return Math.floor(Date.now() / 1000).toString();
}

function buildSignatureBaseString(method, url, oauthParams) {
  const sortedParams = Object.entries(oauthParams)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${percentEncode(key)}=${percentEncode(value)}`)
    .join("&");

  return [
    method.toUpperCase(),
    percentEncode(url),
    percentEncode(sortedParams)
  ].join("&");
}

function buildSigningKey(apiKeySecret, accessTokenSecret) {
  return `${percentEncode(apiKeySecret)}&${percentEncode(accessTokenSecret)}`;
}

function signRequest(baseString, signingKey) {
  return crypto
    .createHmac("sha1", signingKey)
    .update(baseString)
    .digest("base64");
}

function buildAuthorizationHeader(oauthParams) {
  const headerParams = Object.entries(oauthParams)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${percentEncode(key)}="${percentEncode(value)}"`)
    .join(", ");

  return `OAuth ${headerParams}`;
}

export async function postTweet(config, text) {
  const endpoint = "https://api.twitter.com/2/tweets";
  const oauthParams = {
    oauth_consumer_key: config.apiKey,
    oauth_nonce: createNonce(),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: createTimestamp(),
    oauth_token: config.accessToken,
    oauth_version: "1.0"
  };

  const baseString = buildSignatureBaseString("POST", endpoint, oauthParams);
  const signingKey = buildSigningKey(config.apiKeySecret, config.accessTokenSecret);
  const oauthSignature = signRequest(baseString, signingKey);
  const authorization = buildAuthorizationHeader({
    ...oauthParams,
    oauth_signature: oauthSignature
  });

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: authorization,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ text })
  });

  const bodyText = await response.text();
  let body;

  try {
    body = JSON.parse(bodyText);
  } catch {
    body = { raw: bodyText };
  }

  if (!response.ok) {
    throw new Error(`X API error ${response.status}: ${JSON.stringify(body)}`);
  }

  return body;
}
