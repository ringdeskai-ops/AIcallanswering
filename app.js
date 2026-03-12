const express = require('express');
const axios = require('axios');
require('dotenv').config();
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.all('/api/retell-webhook', async (req, res) => {
    if (req.method === 'GET') {
        return res.status(200).send("<h1>AiringDesk Server is Online</h1><p>Ready for Twilio POST.</p>");
    }
    try {
        console.log("📞 Received call from:", req.body.From);
        const response = await axios.post(
            'https://api.retellai.com/v2/register-call',
            {
                agent_id: process.env.RETELL_AGENT_ID,
                direction: 'inbound',
                from_number: req.body.From,
                to_number: req.body.To
            },
            {
                headers: { 'Authorization': `Bearer ${process.env.RETELL_API_KEY}` }
            }
        );

        res.type('text/xml');
        res.send(`
            <Response>
                <Connect>
                    <Stream url="wss://api.retellai.com/audio-websocket/${response.data.call_id}" />
                </Connect>
            </Response>
        `);
        console.log(`✅ Stream connected: ${response.data.call_id}`);
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        res.status(500).send('<Response><Hangup/></Response>');
    }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));
