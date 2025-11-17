import { TwitterApi } from 'twitter-api-v2';

const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY!,
  appSecret: process.env.TWITTER_API_SECRET!,
  accessToken: process.env.TWITTER_ACCESS_TOKEN!,
  accessSecret: process.env.TWITTER_ACCESS_SECRET!,
});

const twitterClient = client.readWrite;

export interface Tweet {
  id: string;
  text: string;
  author_id?: string;
  created_at?: string;
}

export async function postTweet(content: string, imageUrl?: string): Promise<Tweet> {
  try {
    let mediaId: string | undefined;

    if (imageUrl) {
      try {
        // Download image and upload to Twitter
        const imageResponse = await fetch(imageUrl);
        const imageBuffer = await imageResponse.arrayBuffer();
        mediaId = await twitterClient.v1.uploadMedia(Buffer.from(imageBuffer), { mimeType: 'image/jpeg' });
      } catch (error) {
        console.error('Error uploading image:', error);
        // Continue without image if upload fails
      }
    }

    const response = await twitterClient.v2.tweet({
      text: content,
      ...(mediaId && { media: { media_ids: [mediaId] } }),
    });

    return {
      id: response.data.id,
      text: response.data.text,
    };
  } catch (error) {
    console.error('Error posting tweet:', error);
    throw error;
  }
}

export async function replyToTweet(tweetId: string, content: string): Promise<Tweet> {
  try {
    const response = await twitterClient.v2.reply(content, tweetId);
    return {
      id: response.data.id,
      text: response.data.text,
    };
  } catch (error) {
    console.error('Error replying to tweet:', error);
    throw error;
  }
}

export async function getMentions(sinceId?: string): Promise<Tweet[]> {
  try {
    const userId = await getAuthenticatedUserId();
    const params: any = {
      max_results: 100,
      'tweet.fields': 'created_at,author_id',
    };

    if (sinceId) {
      params.since_id = sinceId;
    }

    const mentions = await twitterClient.v2.userMentionTimeline(userId, params);

    return mentions.data.data?.map(tweet => ({
      id: tweet.id,
      text: tweet.text,
      author_id: tweet.author_id,
      created_at: tweet.created_at,
    })) || [];
  } catch (error) {
    console.error('Error fetching mentions:', error);
    throw error;
  }
}

export async function searchPopularTweets(query: string, maxResults: number = 10): Promise<Tweet[]> {
  try {
    const response = await twitterClient.v2.search(query, {
      max_results: maxResults,
      'tweet.fields': 'created_at,author_id,public_metrics',
      sort_order: 'relevancy',
    });

    return response.data.data?.map(tweet => ({
      id: tweet.id,
      text: tweet.text,
      author_id: tweet.author_id,
      created_at: tweet.created_at,
    })) || [];
  } catch (error) {
    console.error('Error searching tweets:', error);
    throw error;
  }
}

let cachedUserId: string | null = null;

async function getAuthenticatedUserId(): Promise<string> {
  if (cachedUserId) {
    return cachedUserId;
  }

  try {
    const user = await twitterClient.v2.me();
    cachedUserId = user.data.id;
    return cachedUserId;
  } catch (error) {
    console.error('Error getting authenticated user:', error);
    throw error;
  }
}

export async function getTweetById(tweetId: string): Promise<Tweet | null> {
  try {
    const response = await twitterClient.v2.singleTweet(tweetId, {
      'tweet.fields': 'created_at,author_id',
    });

    return {
      id: response.data.id,
      text: response.data.text,
      author_id: response.data.author_id,
      created_at: response.data.created_at,
    };
  } catch (error) {
    console.error('Error fetching tweet:', error);
    return null;
  }
}

export async function getLatestTweetsFromUser(username: string, maxResults: number = 5): Promise<Tweet[]> {
  try {
    const user = await twitterClient.v2.userByUsername(username);

    if (!user.data) {
      console.error(`User ${username} not found`);
      return [];
    }

    const timeline = await twitterClient.v2.userTimeline(user.data.id, {
      max_results: maxResults,
      'tweet.fields': 'created_at,author_id',
      exclude: ['retweets', 'replies'],
    });

    return timeline.data.data?.map(tweet => ({
      id: tweet.id,
      text: tweet.text,
      author_id: tweet.author_id,
      created_at: tweet.created_at,
    })) || [];
  } catch (error) {
    console.error(`Error fetching tweets from ${username}:`, error);
    return [];
  }
}
