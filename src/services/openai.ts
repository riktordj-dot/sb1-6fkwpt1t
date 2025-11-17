import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const CRYPTO_TOPICS = [
  'Solana pump.fun meme coins',
  'BNB Four.meme meme coins',
  'XRP FirstLedger meme coins',
];

export async function generateTweet(excludeCoins: string[] = []): Promise<{ text: string; imageUrl: string; coinName: string }> {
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

  try {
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

    // Parse the coin name and tweet text
    const coinMatch = fullResponse.match(/COIN:\s*(.+)/i);
    const tweetMatch = fullResponse.match(/TWEET:\s*(.+)/is);

    const coinName = coinMatch ? coinMatch[1].trim() : 'crypto';
    const text = tweetMatch ? tweetMatch[1].trim() : fullResponse;

    const imageUrl = await generateTweetImage(coinName, text);
    return { text, imageUrl, coinName };
  } catch (error) {
    console.error('Error generating tweet:', error);
    throw error;
  }
}

export async function generateReply(mentionContent: string, authorUsername: string): Promise<string> {
  const prompt = `Someone mentioned us on Twitter. Generate a helpful, friendly reply (max 280 characters).

Their tweet: "${mentionContent}"
Their username: @${authorUsername}

The reply should be:
- Helpful and informative
- Friendly and conversational
- Address their question or comment directly
- Keep it concise
- Use 1-2 relevant emojis

Just return the reply text, nothing else.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful crypto community manager who responds to mentions professionally and helpfully. You use emojis to add warmth and personality.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 100,
      temperature: 0.7,
    });

    return response.choices[0].message.content?.trim() || '';
  } catch (error) {
    console.error('Error generating reply:', error);
    throw error;
  }
}

export async function generateComment(tweetContent: string, authorUsername?: string): Promise<string> {
  const isInfluencer = authorUsername && [
    'elonmusk',
    'AnsemSol',
    'a1lon9',
    'pumpfun',
    'blknoiz06'
  ].includes(authorUsername);

  const prompt = isInfluencer
    ? `Generate a ${Math.random() > 0.5 ? 'witty/funny' : 'positive/bullish'} reply (max 280 characters) to this tweet from @${authorUsername}:

"${tweetContent}"

The reply should be:
- ${Math.random() > 0.5 ? 'Clever, humorous, or playfully witty' : 'Enthusiastic, positive, and bullish about crypto/meme coins'}
- Natural and conversational
- Show engagement with their content
- Be respectful and friendly
- Use 1-2 relevant emojis

Just return the reply text, nothing else.`
    : `Generate a thoughtful comment (max 280 characters) on this tweet:

"${tweetContent}"

The comment should:
- Add value to the conversation
- Be insightful and relevant
- Show expertise in crypto/meme coins
- Be conversational and friendly
- Use 1-2 relevant emojis

Just return the comment text, nothing else.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: isInfluencer
            ? 'You are an engaging crypto enthusiast who responds to influencer tweets with either witty/funny remarks or positive/bullish enthusiasm. You use emojis to add personality.'
            : 'You are a knowledgeable crypto enthusiast who adds valuable insights to discussions about meme coins. You use emojis to add personality.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 100,
      temperature: 0.8,
    });

    return response.choices[0].message.content?.trim() || '';
  } catch (error) {
    console.error('Error generating comment:', error);
    throw error;
  }
}

export function getCoinTwitterHandle(coinName: string): string | null {
  const coinTwitterHandles: { [key: string]: string } = {
    'BONK': '@bonk_inu',
    'WIF': '@dogwifcoin',
    'dogwifhat': '@dogwifcoin',
    'MYRO': '@myrothedog',
    'POPCAT': '@popcatsolana',
    'MEW': '@StrayDogsToken',
    'BOME': '@BookOfMeme',
    'PEPE': '@pepecoineth',
    'DOGE': '@dogecoin',
    'SHIB': '@Shibtoken',
    'FLOKI': '@RealFlokiInu',
  };

  const coinNameUpper = coinName.toUpperCase().trim();

  for (const [key, handle] of Object.entries(coinTwitterHandles)) {
    if (coinNameUpper.includes(key) || key.includes(coinNameUpper)) {
      return handle;
    }
  }

  return null;
}

export async function generateTweetImage(coinName: string, tweetText: string): Promise<string> {
  const coinLogos: { [key: string]: string } = {
    'BONK': 'https://assets.coingecko.com/coins/images/28600/large/bonk.jpg',
    'WIF': 'https://assets.coingecko.com/coins/images/33566/large/dogwifhat.jpg',
    'dogwifhat': 'https://assets.coingecko.com/coins/images/33566/large/dogwifhat.jpg',
    'MYRO': 'https://assets.coingecko.com/coins/images/33433/large/myro.png',
    'POPCAT': 'https://assets.coingecko.com/coins/images/32721/large/popcat.png',
    'MEW': 'https://assets.coingecko.com/coins/images/36187/large/mew.jpg',
    'BOME': 'https://assets.coingecko.com/coins/images/36082/large/bome.png',
    'PEPE': 'https://assets.coingecko.com/coins/images/29850/large/pepe-token.jpeg',
    'DOGE': 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
    'SHIB': 'https://assets.coingecko.com/coins/images/11939/large/shiba.png',
    'FLOKI': 'https://assets.coingecko.com/coins/images/16746/large/floki.png',
  };

  const coinNameUpper = coinName.toUpperCase().trim();

  for (const [key, url] of Object.entries(coinLogos)) {
    if (coinNameUpper.includes(key) || key.includes(coinNameUpper)) {
      return url;
    }
  }

  const cryptoImages = [
    'https://images.pexels.com/photos/730564/pexels-photo-730564.jpeg',
    'https://images.pexels.com/photos/844124/pexels-photo-844124.jpeg',
    'https://images.pexels.com/photos/3943716/pexels-photo-3943716.jpeg',
    'https://images.pexels.com/photos/8369648/pexels-photo-8369648.jpeg',
    'https://images.pexels.com/photos/6771607/pexels-photo-6771607.jpeg',
  ];

  return cryptoImages[Math.floor(Math.random() * cryptoImages.length)];
}
