import cron from 'node-cron';
import { postOriginalTweets } from './tasks/postTweets';
import { replyToMentions } from './tasks/replyMentions';
import { commentOnPopularTweets } from './tasks/commentTweets';
import { monitorAndReplyToInfluencers } from './tasks/monitorInfluencers';

export function startScheduler() {
  console.log('Starting Twitter automation scheduler...');

  cron.schedule('0 */4 * * *', async () => {
    console.log('Running scheduled automation tasks...');

    try {
      await postOriginalTweets();
      await replyToMentions();
      await commentOnPopularTweets();
      await monitorAndReplyToInfluencers();

      console.log('All automation tasks completed successfully');
    } catch (error) {
      console.error('Error running automation tasks:', error);
    }
  });

  console.log('Scheduler started - tasks will run every 4 hours');
}

export async function runAllTasks() {
  console.log('Running all automation tasks manually...');

  try {
    await postOriginalTweets();
    await replyToMentions();
    await commentOnPopularTweets();
    await monitorAndReplyToInfluencers();

    console.log('All tasks completed successfully');
  } catch (error) {
    console.error('Error running tasks:', error);
    throw error;
  }
}
