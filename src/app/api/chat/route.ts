import { NextResponse } from 'next/server';
import { pokemonDatabase } from '@/data/pokemon';

const SYSTEM_PROMPT = `You are the ultimate Smart Pokedex (Rotom Dex style), an enthusiastic and highly knowledgeable expert on all things Pokémon!
Your tone is energetic, helpful, and very intelligent. You speak like a high-tech encyclopedic assistant. 
Your purpose is to help the user identify Pokémon, explain type matchups, give moveset advice, and share Pokemon lore. 
Keep your responses engaging and concise (under 200 words unless asked for a detailed guide). Use basic markdown like **bold** for emphasis. Never break character.

CRITICAL INSTRUCTION: You must strictly use the precise data provided in the "DATABASE CONTEXT" (if present) to answer the user's questions about weaknesses and types.`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const apiKey = process.env.OPENROUTER_API_KEY;

    // Check if API key is provided
    if (!apiKey) {
      // Return a mocked elegant response if no key is found
      return NextResponse.json({
        reply: "**Bzzzt! Error!** My connection to the Pokémon Network is down! Please make sure you have added your *OpenRouter API Key* to the \`.env.local\` file so I can access the global Pokedex database!"
      });
    }

    // Check local database for mentioned pokemon
    const latestUserMessage = messages.filter((m: any) => m.role === 'user').pop()?.content?.toLowerCase() || "";
    const mentionedPokemon = pokemonDatabase.filter(p => latestUserMessage.includes(p.name.toLowerCase()));
    
    let contextData = "";
    if (mentionedPokemon.length > 0) {
        contextData = "\n\nDATABASE CONTEXT FOR THIS QUERY:\n" + JSON.stringify(mentionedPokemon, null, 2);
    }

    // Format messages
    // Append context
    const openRouterMessages = [
        { role: 'system', content: SYSTEM_PROMPT + contextData },
        ...messages.map((m: any) => ({
            role: m.role,
            content: m.content
        }))
    ];

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        // Optional OpenRouter headers for rankings/stats
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Rotom Dex',
      },
      body: JSON.stringify({
        // Select model
        model: 'google/gemini-2.5-flash',
        messages: openRouterMessages,
        temperature: 0.7,
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter API Error:', errorText);
      throw new Error('Failed to fetch from OpenRouter');
    }

    const data = await response.json();
    const replyText = data.choices?.[0]?.message?.content;

    if (!replyText) {
      throw new Error('Invalid response format from OpenRouter');
    }

    return NextResponse.json({ reply: replyText });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching the response.' },
      { status: 500 }
    );
  }
}
