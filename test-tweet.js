import { TwitterApi } from 'twitter-api-v2';
import dotenv from 'dotenv';

dotenv.config();

const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_SECRET,
});

const twitterClient = client.readWrite;

async function testPost() {
  try {
    console.log('Testing Twitter API connection...');

    const tweet = await twitterClient.v2.tweet('🚀 Test post from crypto meme bot! Testing automation systems... #crypto #test');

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

testPost();
