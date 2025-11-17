import { generateReply } from '../../services/openai';
import { getMentions, replyToTweet } from '../../services/twitter';
import { saveMention, updateMentionReply, updateStats, getLastProcessedId, updateLastProcessedId } from '../../services/supabase';

export async function replyToMentions() {
  console.log('Starting to reply to mentions...');

  try {
    const lastProcessedId = await getLastProcessedId('mentions');
    console.log('Last processed mention ID:', lastProcessedId);

    const mentions = await getMentions(lastProcessedId || undefined);
    console.log(`Found ${mentions.length} new mentions`);

    if (mentions.length === 0) {
      console.log('No new mentions to process');
      return;
    }

    let repliedCount = 0;
    const today = new Date().toISOString().split('T')[0];

    for (const mention of mentions) {
      try {
        await saveMention({
          mention_id: mention.id,
          author_username: mention.author_id || 'unknown',
          content: mention.text,
          replied: false,
        });

        const replyContent = await generateReply(mention.text, mention.author_id || 'user');
        console.log(`Generated reply for mention ${mention.id}: ${replyContent}`);

        const replyTweet = await replyToTweet(mention.id, replyContent);
        console.log(`Replied to mention ${mention.id} successfully`);

        await updateMentionReply(mention.id, replyTweet.id);

        await saveTweet({
          tweet_id: replyTweet.id,
          content: replyContent,
          type: 'reply',
          reply_to_tweet_id: mention.id,
          status: 'posted',
          posted_at: new Date(),
        });

        repliedCount++;

        await sleep(5000);
      } catch (error) {
        console.error(`Error replying to mention ${mention.id}:`, error);
      }
    }

    if (mentions.length > 0) {
      await updateLastProcessedId('mentions', mentions[0].id);
    }

    if (repliedCount > 0) {
      await updateStats(today, { mentions_replied: repliedCount });
    }

    console.log(`Finished replying to mentions. Replied to ${repliedCount} mentions.`);
  } catch (error) {
    console.error('Error in replyToMentions:', error);
    throw error;
  }
}

async function saveTweet(data: {
  tweet_id: string;
  content: string;
  type: 'original' | 'reply' | 'comment';
  reply_to_tweet_id?: string;
  status: 'posted' | 'failed';
  posted_at?: Date;
}) {
  const { supabase } = await import('../../services/supabase');
  await supabase.from('tweets').insert([data]);
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
