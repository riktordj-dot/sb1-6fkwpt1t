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

function getCoinTwitterHandle(coinName) {
  const coinTwitterHandles = {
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
    if (coinNameUpper.includes(key) || key.toUpperCase().includes(coinNameUpper)) {
      return handle;
    }
  }

  return null;
}

async function testTweetWithTag() {
  try {
    console.log('Generating tweet with coin tag...');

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

    const coinMatch = fullResponse.match(/COIN:\s*(.+)/i);
    const tweetMatch = fullResponse.match(/TWEET:\s*(.+)/is);

    const coinName = coinMatch ? coinMatch[1].trim() : 'crypto';
    let tweetText = tweetMatch ? tweetMatch[1].trim() : fullResponse;

    console.log('Coin:', coinName);
    console.log('Original tweet:', tweetText);

    const twitterHandle = getCoinTwitterHandle(coinName);
    if (twitterHandle) {
      tweetText = `${tweetText}\n\n${twitterHandle}`;
      console.log('Tagged:', twitterHandle);
    }

    const coinLogos = {
      'BONK': 'https://assets.coingecko.com/coins/images/28600/large/bonk.jpg',
      'WIF': 'https://assets.coingecko.com/coins/images/33566/large/dogwifhat.jpg',
      'dogwifhat': 'https://assets.coingecko.com/coins/images/33566/large/dogwifhat.jpg',
      'MYRO': 'https://assets.coingecko.com/coins/images/33433/large/myro.png',
      'POPCAT': 'https://assets.coingecko.com/coins/images/32721/large/popcat.png',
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

    const imageData = await fetch(imageUrl);
    const imageBuffer = await imageData.arrayBuffer();

    console.log('Uploading image to Twitter...');
    const mediaId = await twitterClient.v1.uploadMedia(Buffer.from(imageBuffer), { mimeType: 'image/jpeg' });

    console.log('Posting tweet with tag...');
    console.log('Final tweet text:', tweetText);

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

testTweetWithTag();
