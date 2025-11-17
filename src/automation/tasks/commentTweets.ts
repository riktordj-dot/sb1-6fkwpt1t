import { generateComment } from '../../services/openai';
import { searchPopularTweets, replyToTweet } from '../../services/twitter';
import { saveTweet, updateStats, getTodayStats } from '../../services/supabase';

const MAX_COMMENTS_PER_DAY = 5;

const SEARCH_QUERIES = [
  'solana meme coin -is:retweet lang:en',
  'pump.fun -is:retweet lang:en',
  'bnb meme coin -is:retweet lang:en',
  'four.meme -is:retweet lang:en',
  'xrp meme coin -is:retweet lang:en',
  'firstledger -is:retweet lang:en',
];

export async function commentOnPopularTweets() {
  console.log('Starting to comment on popular tweets...');

  try {
    const todayStats = await getTodayStats();
    const commentsPosted = todayStats.comments_posted || 0;

    if (commentsPosted >= MAX_COMMENTS_PER_DAY) {
      console.log(`Already posted ${commentsPosted} comments today. Skipping.`);
      return;
    }

    const commentsToPost = MAX_COMMENTS_PER_DAY - commentsPosted;
    console.log(`Posting ${commentsToPost} comments...`);

    const query = SEARCH_QUERIES[Math.floor(Math.random() * SEARCH_QUERIES.length)];
    console.log(`Searching with query: ${query}`);

    const popularTweets = await searchPopularTweets(query, 10);
    console.log(`Found ${popularTweets.length} popular tweets`);

    if (popularTweets.length === 0) {
      console.log('No popular tweets found to comment on');
      return;
    }

    let commented = 0;
    const today = new Date().toISOString().split('T')[0];

    for (const tweet of popularTweets) {
      if (commented >= commentsToPost) {
        break;
      }

      try {
        const commentContent = await generateComment(tweet.text, undefined);
        console.log(`Generated comment for tweet ${tweet.id}: ${commentContent}`);

        const commentTweet = await replyToTweet(tweet.id, commentContent);
        console.log(`Posted comment on tweet ${tweet.id} successfully`);

        await saveTweet({
          tweet_id: commentTweet.id,
          content: commentContent,
          type: 'comment',
          reply_to_tweet_id: tweet.id,
          status: 'posted',
          posted_at: new Date(),
        });

        commented++;

        await sleep(10000);
      } catch (error) {
        console.error(`Error commenting on tweet ${tweet.id}:`, error);
      }
    }

    if (commented > 0) {
      await updateStats(today, { comments_posted: commented });
    }

    console.log(`Finished commenting on popular tweets. Posted ${commented} comments.`);
  } catch (error) {
    console.error('Error in commentOnPopularTweets:', error);
    throw error;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
