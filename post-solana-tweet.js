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

async function postSolanaTweet() {
  try {
    console.log('Generating Solana meme coin tweet and image...');

    // Generate tweet text
    const prompt = `Generate a short, engaging tweet (max 280 characters) about a top trending Solana meme coin like BONK, WIF (dogwifhat), or MYRO.
The tweet should be:
- Informative and insightful about the coin's recent performance or community
- Include relevant crypto insights or trends
- Use 1-2 relevant hashtags
- Be authentic and conversational
- NO emojis

Just return the tweet text, nothing else.`;

    const textResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a crypto enthusiast and expert who creates engaging, informative tweets about Solana meme coins.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 100,
      temperature: 0.8,
    });

    const tweetText = textResponse.choices[0].message.content?.trim() || '';
    console.log('Generated tweet:', tweetText);

    // Use a crypto-themed stock image from Pexels
    console.log('Using crypto stock image...');
    const imageUrl = 'https://images.pexels.com/photos/730564/pexels-photo-730564.jpeg';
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

postSolanaTweet();
