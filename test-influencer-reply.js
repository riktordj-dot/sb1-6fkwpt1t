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

async function generateInfluencerReply(tweetContent, authorUsername) {
  const style = Math.random() > 0.5 ? 'witty/funny' : 'positive/bullish';

  const prompt = `Generate a ${style} reply (max 280 characters) to this tweet from @${authorUsername}:

"${tweetContent}"

The reply should be:
- ${style === 'witty/funny' ? 'Clever, humorous, or playfully witty' : 'Enthusiastic, positive, and bullish about crypto/meme coins'}
- Natural and conversational
- Show engagement with their content
- Be respectful and friendly
- NO emojis

Just return the reply text, nothing else.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an engaging crypto enthusiast who responds to influencer tweets with either witty/funny remarks or positive/bullish enthusiasm.',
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
}

async function testInfluencerReply() {
  try {
    console.log('Testing influencer reply generation...');

    const testUsername = 'AnsemSol';
    console.log(`Fetching latest tweets from @${testUsername}...`);

    const user = await twitterClient.v2.userByUsername(testUsername);
    console.log('User found:', user.data.username);

    const timeline = await twitterClient.v2.userTimeline(user.data.id, {
      max_results: 5,
      'tweet.fields': 'created_at,author_id',
      exclude: ['retweets', 'replies'],
    });

    const tweets = timeline.data.data || [];
    console.log(`Found ${tweets.length} tweets`);

    if (tweets.length === 0) {
      console.log('No tweets found');
      return;
    }

    const tweet = tweets[0];
    console.log('\nLatest tweet:', tweet.text);
    console.log('\nGenerating reply...');

    const reply = await generateInfluencerReply(tweet.text, testUsername);
    console.log('\nGenerated reply:', reply);

    console.log('\n✅ Test completed successfully!');
    console.log('Note: Not actually posting to avoid spamming. The bot will post when running the automation.');

  } catch (error) {
    console.error('❌ Error:', error);
    if (error.data) {
      console.error('Error details:', JSON.stringify(error.data, null, 2));
    }
  }
}

testInfluencerReply();
