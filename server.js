const http = require("http");
const fs = require("fs");
const path = require("path");
const querystring = require("querystring");

const PORT = process.env.PORT || 3000;

function sendText(res, statusCode, text) {
  res.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}

function sendHtml(res, statusCode, html) {
  res.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}

function sendFile(res, statusCode, filePath) {
  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) {
      return sendText(res, 500, "500 Server Error\n");
    }
    sendHtml(res, statusCode, data);
  });
}

function readBody(req, limitBytes = 1_000_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(Object.assign(new Error("Payload too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
    req.on("error", reject);
  });
}

const routes = {
  "GET /": (req, res) =>
    sendFile(res, 200, path.join(__dirname, "pages", "home.html")),

  "GET /about": (req, res) =>
    sendFile(res, 200, path.join(__dirname, "pages", "about.html")),

  "GET /contact": (req, res) =>
    sendFile(res, 200, path.join(__dirname, "pages", "contact.html")),
};

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = (req.url || "/").split("?")[0];
    const key = `${req.method} ${urlPath}`;

    if (req.method === "POST" && urlPath === "/submit") {
      const contentType = (req.headers["content-type"] || "").split(";")[0];

      if (contentType !== "application/x-www-form-urlencoded") {
        return sendText(res, 400, "Invalid form data");
      }

      const body = await readBody(req);
      const data = querystring.parse(body);

      const name = String(data.name || "").trim();
      const email = String(data.email || "").trim();

      if (!name || !email) {
        return sendText(res, 400, "Invalid form data");
      }

      return sendHtml(
        res,
        200,
        `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Submitted</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<nav class="navbar navbar-dark bg-dark">
  <div class="container">
    <a class="navbar-brand" href="/">MyServer</a>
  </div>
</nav>

<main class="py-5">
  <div class="container">
    <div class="bg-white rounded-4 shadow-sm p-4 p-md-5">
      <h1 class="mb-3">Form submitted ✅</h1>
      <p class="lead mb-4">Thanks, <strong>${escapeHtml(name)}</strong>!</p>
      <ul class="list-group mb-4">
        <li class="list-group-item"><strong>Name:</strong> ${escapeHtml(name)}</li>
        <li class="list-group-item"><strong>Email:</strong> ${escapeHtml(email)}</li>
      </ul>
      <a class="btn btn-primary" href="/contact">Back to Contact</a>
      <a class="btn btn-outline-secondary ms-2" href="/">Home</a>
    </div>
  </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>`
      );
    }

    const handler = routes[key];
    if (handler) return handler(req, res);

    return sendFile(res, 404, path.join(__dirname, "pages", "404.html"));
  } catch (err) {
    if (err && err.statusCode === 413) {
      return sendText(res, 413, "Payload too large");
    }
    return sendText(res, 500, "500 Server Error\n");
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// простая защита от XSS в подтверждающей HTML-странице
function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
