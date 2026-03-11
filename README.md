# WhatsApp Web API Backend

Node.js backend that integrates with **WhatsApp Web** (QR code + Socket.IO) and exposes a **REST API** to send messages. Includes session persistence, automatic reconnection, request validation, rate limiting, and a modular architecture.

## Features

- **REST API**: Send messages via `POST /api/messages/send` (phone + message).
- **Real-time QR**: QR code streamed to clients over **Socket.IO** for authentication.
- **Session persistence**: Uses `whatsapp-web.js` LocalAuth so you don’t need to scan QR again after server restart.
- **Auto reconnection**: Re-initializes the WhatsApp client after disconnection.
- **Concurrency**: Optional queuing (configurable concurrency) for send requests.
- **Modular layout**: Controllers, services, routes, socket layer, validators, centralized errors, structured logging, rate limiting.

## Prerequisites

- **Node.js** 18+
- **npm** or yarn

## Setup

1. **Clone and install**

   ```bash
   git clone <repo-url>
   cd whatsapp-api-backend   # or your project folder
   npm install
   ```

2. **Environment variables**

   Create .env in your project. For full environment variable documentation, see: [Environment variables](https://docs.google.com/document/d/1m9gVtRq4LWcbc5JHMvowY3x1p5NoARR9R4iNEADlWls/edit?usp=sharing) (replace with your doc URL).

   Copy the example env file and adjust as needed:

   | Variable | Description | Default |
   |----------|-------------|---------|
   | `PORT` | HTTP server port | `3000` |
   | `NODE_ENV` | `development` or `production` | `development` |
   | `WHATSAPP_SESSION_PATH` | Directory for WhatsApp session data | `.wwebjs_auth` |
   | `WHATSAPP_CLIENT_ID` | Client id for session (alphanumeric, `_`, `-` only) | `default_client` |
   | `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | `60000` |
   | `RATE_LIMIT_MAX_REQUESTS` | Max requests per window per IP | `30` |
   | `MESSAGE_QUEUE_CONCURRENCY` | Max concurrent send operations | `3` |
   | `LOG_LEVEL` | Pino log level | `info` (dev: `debug`) |

3. **Run the server**

   ```bash
   npm start
   ```

4. **Authenticate with WhatsApp**

   - Open a client that connects to Socket.IO (e.g. a simple HTML page or the demo app).
   - Connect to `http://localhost:3000` (or your `PORT`).
   - When the server starts, it will emit a `qr` event with the QR image data; display it and scan with WhatsApp on your phone.
   - After success, the session is stored in `WHATSAPP_SESSION_PATH` and will be reused on next start.

## API

### Send message

- **Endpoint**: `POST /api/messages/send`
- **Body**: `{ "phone": "1234567890", "message": "Your text" }`
- **Phone**: 10–15 digits, E.164 without `+` (e.g. `1234567890`).
- **Message**: Non-empty, max 4096 characters.

**Success (200):**

```json
{
  "success": true,
  "data": {
    "messageId": "...",
    "timestamp": 1234567890
  }
}
```

**Errors**: `400` validation, `503` when WhatsApp is not ready (e.g. QR not scanned), `429` rate limit.

### Status

- **Endpoint**: `GET /api/messages/status`
- **Response**: `{ "success": true, "data": { "whatsappReady": true|false, "queue": { "size", "pending" } } }`

### Health

- **Endpoint**: `GET /health`
- **Response**: `{ "ok": true, "service": "whatsapp-api-backend" }`

## Socket.IO

- **Path**: `/socket.io`
- **Events** (server → client):
  - `qr`: `{ qr }` – QR code data to display for authentication.

Connect from a frontend or tool that supports Socket.IO and listen for `qr` to show the QR image (payload is a data URL for the image). A simple demo page is at **GET /demo/** (serve `public/`).

## Project structure

```
src/
  app.js              # Express app (routes, middleware)
  server.js           # HTTP server + Socket.IO + WhatsApp init
  config/index.js     # Env config
  logger.js           # Structured logging (Pino)
  controllers/        # message.controller.js
  services/           # whatsapp.service.js, queue.service.js
  routes/             # message.routes.js
  socket/             # socket.service.js (Socket.IO + QR emit)
  validators/         # message.validator.js
  middleware/         # errorHandler.js, rateLimiter.js
tests/
  api.test.js         # API endpoint tests
  validation.test.js  # Message/phone validation tests
```

## Tests

Run automated tests (unit + integration):

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

Tests cover:

- **Validation**: Phone format (10–15 digits), message required and max length.
- **API**: Health, status, send endpoint (validation errors, 503 when WhatsApp not ready), 404.

## Demo flow

1. Start server: `npm start` → WhatsApp client initializes and may emit QR.
2. Open **http://localhost:3000/demo/** in a browser to see the QR (Socket.IO + static page).
3. Client connects via Socket.IO and displays QR → user scans with phone.
3. After auth, session is saved; next start can skip QR if session is valid.
4. Call `POST /api/messages/send` with `phone` and `message` → message is queued and sent; response includes `messageId` and `timestamp`.
