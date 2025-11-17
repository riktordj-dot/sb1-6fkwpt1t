import { generateTweet, getCoinTwitterHandle } from '../../services/openai';
import { postTweet } from '../../services/twitter';
import { saveTweet, updateStats, getTodayStats, getRecentPostedCoins } from '../../services/supabase';

const MAX_TWEETS_PER_DAY = 5;
const DELAY_BETWEEN_TWEETS = 30 * 60 * 1000;

export async function postOriginalTweets() {
  console.log('Starting to post original tweets...');

  try {
    const todayStats = await getTodayStats();
    const tweetsPosted = todayStats.tweets_posted || 0;

    if (tweetsPosted >= MAX_TWEETS_PER_DAY) {
      console.log(`Already posted ${tweetsPosted} tweets today. Skipping.`);
      return;
    }

    const tweetsToPost = MAX_TWEETS_PER_DAY - tweetsPosted;
    console.log(`Posting ${tweetsToPost} tweets...`);

    const recentCoins = await getRecentPostedCoins(5);
    console.log(`Recently posted coins: ${recentCoins.join(', ') || 'none'}`);

    for (let i = 0; i < tweetsToPost; i++) {
      try {
        const { text, imageUrl, coinName } = await generateTweet(recentCoins);
        console.log(`Generated tweet ${i + 1} about ${coinName}: ${text}`);
        console.log(`Generated image: ${imageUrl}`);

        const twitterHandle = getCoinTwitterHandle(coinName);
        let finalTweetText = text;

        if (twitterHandle) {
          finalTweetText = `${text}\n\n${twitterHandle}`;
          console.log(`Tagged ${twitterHandle} for ${coinName}`);
        }

        const tweet = await postTweet(finalTweetText, imageUrl);
        console.log(`Posted tweet ${i + 1} successfully: ${tweet.id}`);

        await saveTweet({
          tweet_id: tweet.id,
          content: finalTweetText,
          type: 'original',
          status: 'posted',
          posted_at: new Date(),
        });

        const today = new Date().toISOString().split('T')[0];
        await updateStats(today, { tweets_posted: 1 });

        if (i < tweetsToPost - 1) {
          console.log(`Waiting ${DELAY_BETWEEN_TWEETS / 1000 / 60} minutes before next tweet...`);
          await sleep(DELAY_BETWEEN_TWEETS);
        }
      } catch (error) {
        console.error(`Error posting tweet ${i + 1}:`, error);

        await saveTweet({
          content: 'Failed to generate',
          type: 'original',
          status: 'failed',
          error_message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    console.log('Finished posting original tweets');
  } catch (error) {
    console.error('Error in postOriginalTweets:', error);
    throw error;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
