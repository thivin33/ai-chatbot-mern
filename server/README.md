# Chatbot Backend

Minimal Node + Express backend for the Chatbot frontend.

Features
- Express server
- Mongoose models: User, Chat
- Auth endpoints: `/api/auth/signup`, `/api/auth/login`
- Chats endpoints: `/api/chats`

Quick start
1. cd server
2. npm install
3. Copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`.
4. Start the server:

```bash
npm run dev
```

Notes
- This is a minimal starter: add authentication middleware, validation, rate limiting, and production hardening before deploying.
- Add your AI provider API key to `.env` as `AI_API_KEY` and call it from an endpoint when integrating AI.
