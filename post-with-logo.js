import { TwitterApi } from 'twitter-api-v2';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_SECRET,
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const twitterClient = client.readWrite;

async function postWithCoinLogo() {
  try {
    console.log('Generating Solana meme coin tweet with coin logo...');

    // Generate tweet text
    const prompt = `Generate a short, engaging tweet (max 280 characters) about a specific popular meme coin from Solana pump.fun meme coins.
The tweet should be:
- Focus on ONE specific coin (like BONK, WIF, MYRO, etc.)
- Informative and insightful
- Include relevant crypto insights or trends
- Use 1-2 relevant hashtags
- Be authentic and conversational
- NO emojis

Return in this exact format:
COIN: [coin name/ticker]
TWEET: [tweet text]`;

    const textResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a crypto enthusiast and expert who creates engaging, informative tweets about specific meme coins on Solana.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 150,
      temperature: 0.8,
    });

    const fullResponse = textResponse.choices[0].message.content?.trim() || '';
    console.log('Full response:', fullResponse);

    // Parse the coin name and tweet text
    const coinMatch = fullResponse.match(/COIN:\s*(.+)/i);
    const tweetMatch = fullResponse.match(/TWEET:\s*(.+)/is);

    const coinName = coinMatch ? coinMatch[1].trim() : 'crypto';
    const tweetText = tweetMatch ? tweetMatch[1].trim() : fullResponse;

    console.log('Coin:', coinName);
    console.log('Tweet:', tweetText);

    // Get coin logo
    const coinLogos = {
      'BONK': 'https://assets.coingecko.com/coins/images/28600/large/bonk.jpg',
      'WIF': 'https://assets.coingecko.com/coins/images/33566/large/dogwifhat.jpg',
      'dogwifhat': 'https://assets.coingecko.com/coins/images/33566/large/dogwifhat.jpg',
      'MYRO': 'https://assets.coingecko.com/coins/images/33433/large/myro.png',
      'POPCAT': 'https://assets.coingecko.com/coins/images/32721/large/popcat.png',
      'MEW': 'https://assets.coingecko.com/coins/images/36187/large/mew.jpg',
      'BOME': 'https://assets.coingecko.com/coins/images/36082/large/bome.png',
    };

    let imageUrl = 'https://images.pexels.com/photos/730564/pexels-photo-730564.jpeg';
    const coinNameUpper = coinName.toUpperCase().trim();

    for (const [key, url] of Object.entries(coinLogos)) {
      if (coinNameUpper.includes(key) || key.toUpperCase().includes(coinNameUpper)) {
        imageUrl = url;
        break;
      }
    }

    console.log('Image URL:', imageUrl);

    // Download and upload image to Twitter
    console.log('Downloading image...');
    const imageData = await fetch(imageUrl);
    const imageBuffer = await imageData.arrayBuffer();

    console.log('Uploading image to Twitter...');
    const mediaId = await twitterClient.v1.uploadMedia(Buffer.from(imageBuffer), { mimeType: 'image/jpeg' });

    // Post tweet with image
    console.log('Posting tweet...');
    const tweet = await twitterClient.v2.tweet({
      text: tweetText,
      media: { media_ids: [mediaId] },
    });

    console.log('✅ Tweet posted successfully!');
    console.log('Tweet ID:', tweet.data.id);
    console.log('Tweet text:', tweet.data.text);

  } catch (error) {
    console.error('❌ Error posting tweet:', error);
    if (error.data) {
      console.error('Error details:', JSON.stringify(error.data, null, 2));
    }
  }
}

postWithCoinLogo();
