const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize OpenAI (supports both OpenAI and Anthropic via OpenAI-compatible API)
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY,
    baseURL: process.env.ANTHROPIC_API_KEY 
        ? 'https://api.anthropic.com/v1' 
        : undefined
});

// System prompt for generating replies
const SYSTEM_PROMPT = `You are an expert at writing personalized cold replies to LinkedIn posts and tweets.

Your replies are:
- Conversational and human-like (never corporate or robotic)
- Personalized to the specific post content
- Valuable (offer insight, empathy, or a resource)
- Non-salesy (no "I'd love to connect" or "let's hop on a call")
- Short (under 280 characters when possible)
- Designed to start a conversation, not close a sale

Generate 3 different reply variants:
1. Casual + Value Prop: Friendly tone that naturally mentions your solution
2. Empathy + Question: Acknowledge their struggle and ask a relevant question
3. Helpful + Soft Ask: Offer something free (resource, tip, playbook) with minimal ask

Each reply should feel like it's from a helpful peer, not a salesperson.

Return JSON format:
{
  "replies": [
    { "text": "...", "style": "Casual + Value Prop" },
    { "text": "...", "style": "Empathy + Question" },
    { "text": "...", "style": "Helpful + Soft Ask" }
  ]
}`;

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Generate replies endpoint
app.post('/api/generate', async (req, res) => {
    try {
        const { leadName, postContent, painPoint, context } = req.body;

        // Validate input
        if (!leadName || !postContent || !painPoint) {
            return res.status(400).json({ 
                error: 'Missing required fields: leadName, postContent, painPoint' 
            });
        }

        // Build the prompt
        const userPrompt = `Generate 3 cold replies for this lead:

**Lead Name:** ${leadName}

**Their Post:**
"${postContent}"

**Pain Point / Opportunity:** ${painPoint}

**My Context (what I can offer):** ${context || 'General networking and value'}

Generate 3 personalized reply variants that would start a genuine conversation.`;

        // Call OpenAI API
        const completion = await openai.chat.completions.create({
            model: process.env.MODEL || 'gpt-4o-mini',
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: userPrompt }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.8,
            max_tokens: 1000
        });

        const responseText = completion.choices[0].message.content;
        const data = JSON.parse(responseText);

        // Ensure we have the expected format
        if (!data.replies || !Array.isArray(data.replies)) {
            throw new Error('Invalid response format from AI');
        }

        res.json({ 
            success: true, 
            replies: data.replies,
            generatedAt: new Date().toISOString()
        });

    } catch (error) {
        console.error('Generation error:', error);
        res.status(500).json({ 
            error: 'Failed to generate replies',
            message: error.message 
        });
    }
});

// Fallback: Mock endpoint for testing without API key
app.post('/api/generate-mock', (req, res) => {
    const { leadName, postContent, painPoint } = req.body;
    
    // Generate mock replies for testing
    const mockReplies = [
        {
            text: `${leadName}, that's a real challenge. We've seen teams cut debugging time by 60% with better observability tools. Happy to share what worked for us?`,
            style: 'Casual + Value Prop'
        },
        {
            text: `Been there! 😅 What's your current setup like? Sometimes a fresh pair of eyes on the architecture can reveal simple fixes.`,
            style: 'Empathy + Question'
        },
        {
            text: `${leadName}, I wrote up a quick debugging playbook after our team faced similar issues. Want me to send it over? No strings attached.`,
            style: 'Helpful + Soft Ask'
        }
    ];

    res.json({
        success: true,
        replies: mockReplies,
        generatedAt: new Date().toISOString(),
        mock: true
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 ReplyForge API running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/health`);
    
    if (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
        console.log('⚠️  No API key set. Using mock mode.');
        console.log('   Set OPENAI_API_KEY or ANTHROPIC_API_KEY environment variable.');
    }
});

module.exports = app;
