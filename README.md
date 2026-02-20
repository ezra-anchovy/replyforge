# ReplyForge - AI Cold Reply Generator

Generate personalized, non-spammy replies to LinkedIn posts and tweets in seconds.

## Quick Start

### 1. Install Dependencies
```bash
cd projects/replyforge
npm install
```

### 2. Set Up API Key
Copy the example env file and add your API key:
```bash
cp .env.example .env
```

Edit `.env` and add either:
- `OPENAI_API_KEY=sk-...` for OpenAI GPT-4
- `ANTHROPIC_API_KEY=sk-ant-...` for Claude

### 3. Run the Server
```bash
npm start
```

### 4. Open the App
Open `index.html` in your browser or serve it:
```bash
npx serve .
```

## Features

- **3 Reply Variants**: Get casual, empathy-based, and helpful options
- **Personalized**: Uses lead name, post content, and pain points
- **Non-Salesy**: Writes like a human, not a bot
- **Free Tier**: 5 replies per day
- **Pro Tier**: $9/mo for unlimited replies

## Deployment

### Landing Page (GitHub Pages)
1. Push `index.html` and `app.html` to a GitHub repo
2. Enable GitHub Pages in repo settings
3. Select source branch

### API (Render/Railway)
1. Connect your GitHub repo
2. Set `OPENAI_API_KEY` in environment variables
3. Deploy with build command: `npm install`
4. Start command: `npm start`

## API Endpoints

### POST /api/generate
Generate 3 reply variants.

**Request Body:**
```json
{
  "leadName": "Sarah Chen",
  "postContent": "Just spent 3 hours debugging...",
  "painPoint": "Debugging complexity",
  "context": "We make observability tools"
}
```

**Response:**
```json
{
  "success": true,
  "replies": [
    { "text": "...", "style": "Casual + Value Prop" },
    { "text": "...", "style": "Empathy + Question" },
    { "text": "...", "style": "Helpful + Soft Ask" }
  ]
}
```

### POST /api/generate-mock
Testing endpoint that returns mock replies (no API key required).

### GET /health
Health check endpoint.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key | One of the two |
| `ANTHROPIC_API_KEY` | Anthropic API key | One of the two |
| `MODEL` | Model to use (default: gpt-4o-mini) | No |
| `PORT` | Server port (default: 3000) | No |

## Pricing Model

- **Free**: 5 replies/day (client-side tracking)
- **Pro ($9/mo)**: Unlimited replies, priority generation, history, custom tones

Note: Current implementation uses client-side localStorage for free tier limits. For production, implement user auth and server-side tracking.

## Tech Stack

- **Frontend**: HTML, Tailwind CSS (CDN), Vanilla JS
- **Backend**: Node.js, Express
- **AI**: OpenAI GPT-4o-mini or Anthropic Claude

## License

MIT
