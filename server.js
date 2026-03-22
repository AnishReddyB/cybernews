// Simple proxy server to forward chat messages to OpenAI
// Usage: set OPENAI_API_KEY environment variable (do NOT commit your key)
// Run: npm install && node server.js

const express = require('express');
const fetch = require('node-fetch');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if(!OPENAI_KEY){
  console.warn('WARNING: OPENAI_API_KEY not set. API calls will fail.');
}

app.post('/api/chat', async (req, res) => {
  try{
    const { message } = req.body;
    if(!message) return res.status(400).json({error:'message required'});

    // Build chat request — system prompt tuned for site
    const payload = {
      model: 'gpt-4o-mini',
      messages: [
        {role: 'system', content: 'You are the CyberNews assistant. Answer concisely and use the website context: site contains news headlines, CVE search, and reports. When helpful, suggest clicking articles that match the query. Keep answers short.'},
        {role: 'user', content: message}
      ],
      max_tokens: 512,
      temperature: 0.2
    };

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if(!r.ok){
      const errText = await r.text();
      return res.status(500).json({error:'OpenAI request failed', detail: errText});
    }

    const data = await r.json();
    const out = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) ? data.choices[0].message.content : '';
    res.json({reply: out});
  }catch(e){
    console.error(e);
    res.status(500).json({error: String(e)});
  }
});

const port = process.env.PORT || 3000;
app.listen(port, ()=> console.log(`AI proxy server listening on http://localhost:${port}`));
