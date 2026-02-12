
# Node.js HTTP Server (Without Express)

A simple HTTP server built using the native Node.js `http` module.

The server supports:
- Static HTML pages
- GET routing
- POST form submission (`application/x-www-form-urlencoded`)
- Basic validation
- 404 handling

---

## 🚀 Installation & Run

### 1️⃣ Requirements
- Node.js v14+ (recommended v18+)

Check your Node version:
```bash
node -v
```
2️⃣ Clone or download the project

Navigate into the project folder:

```bash
cd my-http-server
```
3️⃣ Run the server
```bash
node server.js
```

By default the server runs on:
```bash
http://localhost:3000
```

You can override the port using environment variable:

Linux / macOS:
```bash
PORT=5000 node server.js
```

Windows (PowerShell):
```bash
$env:PORT=5000; node server.js
```
📌 Available Routes
✅ GET /

Description: Home page

Response:
HTML page with:

Title: Home

Text: Welcome to the Home Page

✅ GET /about

Description: About page

Response:
HTML page with:

Title: About

Text: Learn more about us

✅ GET /contact

Description: Contact page

Contains a form with:

name

email

Form sends a POST request to /submit.

✅ POST /submit

Content-Type: application/x-www-form-urlencoded

Expected fields:

name

email

Example request (curl):
```bash
curl -X POST http://localhost:3000/submit \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "name=John&email=john@example.com"
```
Successful response:

Status: 200 OK

HTML confirmation page

Invalid request example:
```bash
curl -X POST http://localhost:3000/submit \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "name=&email="
```
Error response:

Status: 400 Bad Request

Body: Invalid form data

❌ Unknown Routes

Any unknown route returns:

Status: 404 Not Found

HTML page with message: Page Not Found

Example:

GET /unknown

⚙ Implementation Limitations

The server uses only native Node.js modules:

http

fs

path

querystring

Maximum POST request body size:

1 MB (1,000,000 bytes)

Larger payloads return 413 Payload Too Large

Only supports:

GET

POST /submit

Only supports:

application/x-www-form-urlencoded for POST requests

No database — data is not stored permanently.

No advanced validation (basic non-empty check only).

🧠 Technical Features

Custom routing system

HTML file serving

Manual body parsing

Basic form validation

XSS protection via escaping

Environment-based port configuration

Bootstrap styling via CDN

📂 Project Structure
```bash
my-http-server/
│
├── server.js
├── README.md
└── pages/
    ├── home.html
    ├── about.html
    ├── contact.html
    └── 404.html
```