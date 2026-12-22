// Netlify function: forwards a "site visited" alert to ntfy.
// The topic is read from the NTFY_TOPIC environment variable set in Netlify,
// so it never appears in the public repo or the page source.
// The request body must be one of the known site keys below.

const ALLOWED_ORIGIN = "https://rochelle24-create.github.io";

const MESSAGES = {
  portfolio: "Someone viewed your portfolio website",
  clinical: "Someone viewed Clinical Trial Finder website",
};

export default async (req) => {
  const headers = {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers });
  }

  const topic = process.env.NTFY_TOPIC;
  if (!topic) {
    return new Response("Not configured", { status: 500, headers });
  }

  const site = (await req.text()).trim();
  const message = MESSAGES[site];
  if (!message) {
    return new Response("Unknown site", { status: 400, headers });
  }

  try {
    await fetch(`https://ntfy.sh/${topic}`, {
      method: "POST",
      headers: { Title: "Site visit" },
      body: message,
    });
  } catch (err) {
    // Never fail the visitor's request because of a notification problem
  }

  return new Response("ok", { status: 200, headers });
};
