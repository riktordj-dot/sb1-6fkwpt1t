import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export async function saveTweet(data: {
  tweet_id?: string;
  content: string;
  type: 'original' | 'reply' | 'comment';
  reply_to_tweet_id?: string;
  status: 'pending' | 'posted' | 'failed';
  posted_at?: Date;
  error_message?: string;
}) {
  const { error } = await supabase.from('tweets').insert([data]);

  if (error) {
    console.error('Error saving tweet:', error);
    throw error;
  }
}

export async function saveMention(data: {
  mention_id: string;
  author_username: string;
  content: string;
  replied?: boolean;
  reply_tweet_id?: string;
  replied_at?: Date;
}) {
  const { error } = await supabase.from('mentions').upsert([data], {
    onConflict: 'mention_id',
  });

  if (error) {
    console.error('Error saving mention:', error);
    throw error;
  }
}

export async function updateMentionReply(mentionId: string, replyTweetId: string) {
  const { error } = await supabase
    .from('mentions')
    .update({
      replied: true,
      reply_tweet_id: replyTweetId,
      replied_at: new Date().toISOString(),
    })
    .eq('mention_id', mentionId);

  if (error) {
    console.error('Error updating mention:', error);
    throw error;
  }
}

export async function getUnrepliedMentions() {
  const { data, error } = await supabase
    .from('mentions')
    .select('*')
    .eq('replied', false)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching unreplied mentions:', error);
    throw error;
  }

  return data || [];
}

export async function updateStats(date: string, updates: {
  tweets_posted?: number;
  mentions_replied?: number;
  comments_posted?: number;
}) {
  const { data: existing } = await supabase
    .from('automation_stats')
    .select('*')
    .eq('date', date)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from('automation_stats')
      .update({
        tweets_posted: (existing.tweets_posted || 0) + (updates.tweets_posted || 0),
        mentions_replied: (existing.mentions_replied || 0) + (updates.mentions_replied || 0),
        comments_posted: (existing.comments_posted || 0) + (updates.comments_posted || 0),
      })
      .eq('date', date);

    if (error) throw error;
  } else {
    const { error } = await supabase.from('automation_stats').insert([{
      date,
      tweets_posted: updates.tweets_posted || 0,
      mentions_replied: updates.mentions_replied || 0,
      comments_posted: updates.comments_posted || 0,
      total_engagement: 0,
    }]);

    if (error) throw error;
  }
}

export async function getStats(days: number = 7) {
  const { data, error } = await supabase
    .from('automation_stats')
    .select('*')
    .order('date', { ascending: false })
    .limit(days);

  if (error) {
    console.error('Error fetching stats:', error);
    throw error;
  }

  return data || [];
}

export async function getLastProcessedId(processType: 'mentions' | 'tweets' | 'comments'): Promise<string | null> {
  const { data } = await supabase
    .from('last_processed')
    .select('last_id')
    .eq('process_type', processType)
    .maybeSingle();

  return data?.last_id || null;
}

export async function updateLastProcessedId(processType: 'mentions' | 'tweets' | 'comments', lastId: string) {
  const { error } = await supabase
    .from('last_processed')
    .upsert([{
      process_type: processType,
      last_id: lastId,
      updated_at: new Date().toISOString(),
    }], {
      onConflict: 'process_type',
    });

  if (error) {
    console.error('Error updating last processed ID:', error);
    throw error;
  }
}

export async function getTodayStats() {
  const today = new Date().toISOString().split('T')[0];

  const { data } = await supabase
    .from('automation_stats')
    .select('*')
    .eq('date', today)
    .maybeSingle();

  return data || {
    tweets_posted: 0,
    mentions_replied: 0,
    comments_posted: 0,
    total_engagement: 0,
  };
}

export async function getRecentTweets(limit: number = 10) {
  const { data, error } = await supabase
    .from('tweets')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent tweets:', error);
    throw error;
  }

  return data || [];
}

export async function getRecentMentions(limit: number = 10) {
  const { data, error } = await supabase
    .from('mentions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent mentions:', error);
    throw error;
  }

  return data || [];
}

export async function getRecentPostedCoins(limit: number = 5): Promise<string[]> {
  const { data, error } = await supabase
    .from('tweets')
    .select('content')
    .eq('type', 'original')
    .eq('status', 'posted')
    .order('posted_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent coins:', error);
    return [];
  }

  const coins: string[] = [];
  const content = data?.map(t => t.content).join(' ') || '';

  const commonCoins = [
    'BONK', 'WIF', 'MYRO', 'SAMO', 'FOXY', 'TAKI', 'NINJA', 'PONKE', 'POPCAT',
    'MEW', 'ANALOS', 'SEALANA', 'WYNN', 'TREMP', 'SLERF', 'BOME', 'BOOK',
    'DOGWIFHAT', 'PEPE', 'SHIB', 'DOGE', 'FLOKI', 'BABYDOGE'
  ];

  for (const coin of commonCoins) {
    const regex = new RegExp(`\\b${coin}\\b`, 'gi');
    if (regex.test(content)) {
      coins.push(coin.toUpperCase());
    }
  }

  return coins;
}
