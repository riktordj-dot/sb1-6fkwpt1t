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
- Use 2-3 relevant emojis${excludeText}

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

async function testDiversity() {
  console.log('Testing tweet diversity with exclusions...\n');

  const usedCoins = [];

  for (let i = 1; i <= 5; i++) {
    console.log(`\n--- Tweet ${i} ---`);
    console.log(`Excluding coins: ${usedCoins.join(', ') || 'none'}`);

    const { text, coinName } = await generateTweet(usedCoins);

    console.log(`Coin: ${coinName}`);
    console.log(`Tweet: ${text}`);

    usedCoins.push(coinName.toUpperCase());
  }

  console.log('\n✅ Test completed!');
  console.log(`\nAll coins posted: ${usedCoins.join(', ')}`);
  console.log('Each tweet should be about a different coin with humor and emojis.');
}

testDiversity();
