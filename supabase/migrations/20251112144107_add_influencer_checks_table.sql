/*
  # Add influencer checks table

  1. New Tables
    - `influencer_checks`
      - `username` (text, primary key) - Twitter username of the influencer
      - `last_checked_at` (timestamptz) - Last time we checked their tweets
      - `created_at` (timestamptz) - When the record was created
      - `updated_at` (timestamptz) - When the record was last updated

  2. Security
    - Enable RLS on `influencer_checks` table
    - Add policy for service role to manage influencer checks
    - This table is for internal automation tracking only
*/

CREATE TABLE IF NOT EXISTS influencer_checks (
  username text PRIMARY KEY,
  last_checked_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE influencer_checks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can manage influencer checks"
  ON influencer_checks
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
