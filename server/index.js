require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Simple logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chatbot')
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Models
const User = require('./models/User');
const Chat = require('./models/Chat');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/chats', require('./routes/chats'));
// AI endpoint (Gemini / Generative Language)
app.use('/api/ai', require('./routes/ai'));

app.get('/', (req, res) => res.send({ ok: true, message: 'Chatbot backend running' }));

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
