import { generateComment } from '../../services/openai';
import { getLatestTweetsFromUser, replyToTweet } from '../../services/twitter';
import { saveTweet } from '../../services/supabase';
import { supabase } from '../../services/supabase';

const INFLUENCERS = [
  'elonmusk',
  'AnsemSol',
  'a1lon9',
  'pumpfun',
  'blknoiz06',
];

const MAX_REPLIES_PER_INFLUENCER = 1;
const CHECK_INTERVAL_HOURS = 2;

export async function monitorAndReplyToInfluencers() {
  console.log('Monitoring influencer tweets...');

  try {
    for (const username of INFLUENCERS) {
      console.log(`Checking tweets from @${username}...`);

      const lastChecked = await getLastCheckedTime(username);
      const tweets = await getLatestTweetsFromUser(username, 5);

      if (tweets.length === 0) {
        console.log(`No tweets found from @${username}`);
        continue;
      }

      console.log(`Found ${tweets.length} tweets from @${username}`);

      const alreadyReplied = await getAlreadyRepliedTweetIds();
      const newTweets = tweets.filter(tweet => {
        if (alreadyReplied.has(tweet.id)) {
          return false;
        }

        if (lastChecked && tweet.created_at) {
          const tweetTime = new Date(tweet.created_at).getTime();
          return tweetTime > lastChecked;
        }

        return true;
      });

      console.log(`Found ${newTweets.length} new tweets to potentially reply to`);

      let repliedCount = 0;

      for (const tweet of newTweets) {
        if (repliedCount >= MAX_REPLIES_PER_INFLUENCER) {
          break;
        }

        try {
          console.log(`Generating reply for tweet from @${username}: ${tweet.text.substring(0, 50)}...`);

          const replyContent = await generateComment(tweet.text, username);
          console.log(`Generated reply: ${replyContent}`);

          const replyTweet = await replyToTweet(tweet.id, replyContent);
          console.log(`Posted reply to @${username}'s tweet ${tweet.id}`);

          await saveTweet({
            tweet_id: replyTweet.id,
            content: replyContent,
            type: 'comment',
            reply_to_tweet_id: tweet.id,
            status: 'posted',
            posted_at: new Date(),
          });

          repliedCount++;

          await sleep(15000);
        } catch (error) {
          console.error(`Error replying to @${username}'s tweet ${tweet.id}:`, error);
        }
      }

      await updateLastCheckedTime(username);
      console.log(`Finished checking @${username}. Replied to ${repliedCount} tweets.`);

      await sleep(5000);
    }

    console.log('Finished monitoring influencers');
  } catch (error) {
    console.error('Error in monitorAndReplyToInfluencers:', error);
    throw error;
  }
}

async function getLastCheckedTime(username: string): Promise<number | null> {
  try {
    const { data, error } = await supabase
      .from('influencer_checks')
      .select('last_checked_at')
      .eq('username', username)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching last checked time for ${username}:`, error);
      return null;
    }

    return data?.last_checked_at ? new Date(data.last_checked_at).getTime() : null;
  } catch (error) {
    console.error(`Error in getLastCheckedTime for ${username}:`, error);
    return null;
  }
}

async function updateLastCheckedTime(username: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('influencer_checks')
      .upsert({
        username,
        last_checked_at: new Date().toISOString(),
      }, {
        onConflict: 'username',
      });

    if (error) {
      console.error(`Error updating last checked time for ${username}:`, error);
    }
  } catch (error) {
    console.error(`Error in updateLastCheckedTime for ${username}:`, error);
  }
}

async function getAlreadyRepliedTweetIds(): Promise<Set<string>> {
  try {
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const { data, error } = await supabase
      .from('tweets')
      .select('reply_to_tweet_id')
      .eq('type', 'comment')
      .gte('posted_at', oneDayAgo.toISOString())
      .not('reply_to_tweet_id', 'is', null);

    if (error) {
      console.error('Error fetching already replied tweet IDs:', error);
      return new Set();
    }

    return new Set(data?.map(t => t.reply_to_tweet_id).filter(Boolean) || []);
  } catch (error) {
    console.error('Error in getAlreadyRepliedTweetIds:', error);
    return new Set();
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
