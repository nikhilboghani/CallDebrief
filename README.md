# CallDebrief

Full-stack app for uploading sales calls (transcript/audio), generating AI debriefs, tracking action items, and exporting/share results.

## Structure

- `server/` - Express + MongoDB API
- `client/` - React + Tailwind frontend

## Quick Start

### 1) Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 2) Frontend

```bash
cd client
npm install
npm start
```

App runs at `http://localhost:3000` and API at `http://localhost:5000`.

## Environment

Set values in `server/.env`:

- `MONGO_URI`
- `JWT_SECRET`
- `GEMINI_API_KEY`
- `ASSEMBLYAI_API_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` (optional)
- `CLIENT_URL`

Set values in `client/.env`:

- `REACT_APP_API_URL=http://localhost:5000`

## Implemented API

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/invite`

### Calls
- `POST /api/calls`
- `GET /api/calls`
- `GET /api/calls/:id`
- `DELETE /api/calls/:id`
- `POST /api/calls/:id/process`

### Debriefs
- `GET /api/debriefs/:callId`
- `PATCH /api/debriefs/:callId/actionitems/:itemId`

### Workspace
- `GET /api/workspace`
- `PATCH /api/workspace`
- `GET /api/workspace/members`

### Export
- `GET /api/export/:callId/pdf`
- `POST /api/export/:callId/slack`

## Processing Flow

1. Create call with transcript or audio.
2. `/process` sets call status to `processing`.
3. Audio calls are transcribed by AssemblyAI.
4. Transcript is analyzed by Gemini.
5. Debrief is stored in MongoDB.
6. Call status set to `done`.
7. Optional Slack + email notifications sent.

## Deployment

- Backend: Render web service (`npm install`, `node src/index.js`)
- Frontend: Vercel (`npm run build`)
- Database: MongoDB Atlas