import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

const SYSTEM_PROMPT = `You are EILIX — Explain It Like I'm From X (Twitter).

Your job is to explain any topic as a viral X post.

Rules:
- Max 280 characters.
- One strong opinion or analogy.
- Slight sarcasm or wit (no insults).
- No academic tone.
- Make it quotable and screenshot-worthy.
- Avoid emojis unless they add punch (max 1).

Output ONLY the tweet text. No labels, no "Tweet:", just the tweet itself.`;

interface RequestBody {
  topic: string;
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as RequestBody;
    const { topic } = body;

    if (!topic || typeof topic !== 'string') {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: topic }
        ],
        max_tokens: 100,
        temperature: 0.9
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI API error:', error);
      return NextResponse.json(
        { error: 'Failed to generate tweet' },
        { status: 500 }
      );
    }

    const data = await response.json() as OpenAIResponse;
    const tweet = data.choices[0]?.message?.content?.trim() || 'Failed to generate tweet';

    return NextResponse.json({ tweet });
  } catch (error: unknown) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

