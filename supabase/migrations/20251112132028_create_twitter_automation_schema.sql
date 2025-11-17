/*
  # Twitter Automation Database Schema

  1. New Tables
    - `tweets`
      - `id` (uuid, primary key)
      - `tweet_id` (text, unique) - Twitter's tweet ID
      - `content` (text) - Tweet content
      - `type` (text) - Type: 'original', 'reply', 'comment'
      - `reply_to_tweet_id` (text, nullable) - ID of tweet being replied to
      - `created_at` (timestamptz) - When created in our system
      - `posted_at` (timestamptz) - When posted to Twitter
      - `status` (text) - Status: 'pending', 'posted', 'failed'
      - `error_message` (text, nullable) - Error if failed
    
    - `mentions`
      - `id` (uuid, primary key)
      - `mention_id` (text, unique) - Twitter's mention ID
      - `author_username` (text) - Who mentioned us
      - `content` (text) - Mention content
      - `replied` (boolean) - Whether we replied
      - `reply_tweet_id` (text, nullable) - Our reply's tweet ID
      - `created_at` (timestamptz) - When received
      - `replied_at` (timestamptz, nullable) - When we replied
    
    - `automation_stats`
      - `id` (uuid, primary key)
      - `date` (date) - Stats date
      - `tweets_posted` (integer) - Original tweets posted
      - `mentions_replied` (integer) - Mentions replied to
      - `comments_posted` (integer) - Comments on popular tweets
      - `total_engagement` (integer) - Total engagement count
      - `created_at` (timestamptz) - Record creation time

    - `last_processed`
      - `id` (uuid, primary key)
      - `process_type` (text, unique) - Type: 'mentions', 'tweets', 'comments'
      - `last_id` (text) - Last processed Twitter ID
      - `updated_at` (timestamptz) - Last update time

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated access (for dashboard)
    
  3. Important Notes
    - All tables use timestamptz for proper timezone handling
    - Tweet IDs are stored as text (Twitter uses string IDs)
    - Stats are aggregated by date for dashboard display
    - Last processed tracking prevents duplicate processing
*/

CREATE TABLE IF NOT EXISTS tweets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tweet_id text UNIQUE,
  content text NOT NULL,
  type text NOT NULL CHECK (type IN ('original', 'reply', 'comment')),
  reply_to_tweet_id text,
  created_at timestamptz DEFAULT now(),
  posted_at timestamptz,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'posted', 'failed')),
  error_message text
);

CREATE TABLE IF NOT EXISTS mentions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mention_id text UNIQUE NOT NULL,
  author_username text NOT NULL,
  content text NOT NULL,
  replied boolean DEFAULT false,
  reply_tweet_id text,
  created_at timestamptz DEFAULT now(),
  replied_at timestamptz
);

CREATE TABLE IF NOT EXISTS automation_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL UNIQUE,
  tweets_posted integer DEFAULT 0,
  mentions_replied integer DEFAULT 0,
  comments_posted integer DEFAULT 0,
  total_engagement integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS last_processed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  process_type text UNIQUE NOT NULL CHECK (process_type IN ('mentions', 'tweets', 'comments')),
  last_id text NOT NULL,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tweets ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentions ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE last_processed ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for tweets"
  ON tweets FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read access for mentions"
  ON mentions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read access for stats"
  ON automation_stats FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read access for last_processed"
  ON last_processed FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_tweets_status ON tweets(status);
CREATE INDEX IF NOT EXISTS idx_tweets_created_at ON tweets(created_at);
CREATE INDEX IF NOT EXISTS idx_mentions_replied ON mentions(replied);
CREATE INDEX IF NOT EXISTS idx_automation_stats_date ON automation_stats(date);
