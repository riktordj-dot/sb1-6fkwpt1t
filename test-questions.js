import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const CRYPTO_TOPICS = [
  'Solana pump.fun meme coins',
  'BNB Four.meme meme coins',
  'XRP FirstLedger meme coins',
];

async function generateTweet(excludeCoins = []) {
  const topic = CRYPTO_TOPICS[Math.floor(Math.random() * CRYPTO_TOPICS.length)];

  const excludeText = excludeCoins.length > 0
    ? `\n- DO NOT mention these coins (already posted recently): ${excludeCoins.join(', ')}`
    : '';

  const prompt = `Generate a short, engaging tweet (max 280 characters) about a specific popular meme coin from ${topic}.
The tweet should be:
- Focus on ONE specific coin (like BONK, WIF, MYRO for Solana, etc.)
- Informative and insightful
- Include relevant crypto insights or trends
- Use 1-2 relevant hashtags
- Be authentic and conversational
- Add humor and personality
- Use 2-3 relevant emojis
- END with an engaging question to spark discussion from holders (e.g., "What's your target?", "Still holding?", "Who's buying the dip?", "Wen moon?", etc.)${excludeText}

Return in this exact format:
COIN: [coin name/ticker]
TWEET: [tweet text]`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a witty crypto enthusiast and expert who creates engaging, humorous tweets about specific meme coins on Solana, BNB, and XRP ecosystems. You add personality and emojis to make tweets more engaging.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    max_tokens: 150,
    temperature: 0.9,
  });

  const fullResponse = response.choices[0].message.content?.trim() || '';

  const coinMatch = fullResponse.match(/COIN:\s*(.+)/i);
  const tweetMatch = fullResponse.match(/TWEET:\s*(.+)/is);

  const coinName = coinMatch ? coinMatch[1].trim() : 'crypto';
  const text = tweetMatch ? tweetMatch[1].trim() : fullResponse;

  return { text, coinName };
}

async function testQuestions() {
  console.log('Testing tweets with engagement questions...\n');

  for (let i = 1; i <= 3; i++) {
    console.log(`\n--- Tweet ${i} ---`);

    const { text, coinName } = await generateTweet();

    console.log(`Coin: ${coinName}`);
    console.log(`Tweet: ${text}`);
    console.log(`Has question: ${text.includes('?') ? '✅ YES' : '❌ NO'}`);
  }

  console.log('\n✅ Test completed!');
  console.log('Each tweet should end with an engaging question for holders.');
}

testQuestions();
