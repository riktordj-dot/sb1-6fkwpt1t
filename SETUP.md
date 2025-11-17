# Twitter Automation App - Setup Guide

This is a full-featured Twitter automation app that automatically posts tweets, replies to mentions, and comments on popular tweets about crypto meme coins.

## Features

- Posts 5 original tweets per day about Solana pump.fun, BNB Four.meme, and XRP FirstLedger meme coins
- Automatically replies to every mention with AI-generated responses
- Comments on 5 popular tweets per day in the crypto niche
- All content generated using GPT-4
- Runs automatically every 4 hours via Vercel cron jobs
- Beautiful dashboard to monitor stats and activity

## Prerequisites

1. **Twitter Developer Account**
   - Go to https://developer.twitter.com/en/portal/dashboard
   - Create a new app with Read and Write permissions
   - Generate API keys and access tokens

2. **OpenAI API Key**
   - Sign up at https://platform.openai.com/
   - Create an API key at https://platform.openai.com/api-keys

3. **Supabase Database**
   - Already configured in your project
   - Database schema is automatically created

4. **Vercel Account** (for deployment)
   - Sign up at https://vercel.com

## Local Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   - Copy `.env.example` to `.env`
   - Fill in all required API keys and secrets:

   ```env
   TWITTER_API_KEY=your_twitter_api_key
   TWITTER_API_SECRET=your_twitter_api_secret
   TWITTER_ACCESS_TOKEN=your_twitter_access_token
   TWITTER_ACCESS_SECRET=your_twitter_access_secret
   OPENAI_API_KEY=your_openai_api_key
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   AUTOMATION_SECRET=generate_random_string
   ```

3. **Run the Development Server**
   ```bash
   npm run dev
   ```

4. **View the Dashboard**
   - Open http://localhost:5173 in your browser
   - You'll see the automation dashboard with stats

## Deployment to Vercel

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Add all environment variables from your `.env` file
   - Deploy

3. **Configure Vercel Environment Variables**

   In your Vercel project settings, add these environment variables:
   - `TWITTER_API_KEY`
   - `TWITTER_API_SECRET`
   - `TWITTER_ACCESS_TOKEN`
   - `TWITTER_ACCESS_SECRET`
   - `OPENAI_API_KEY`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `AUTOMATION_SECRET`

4. **Cron Jobs**

   The app is configured to run automatically every 4 hours via Vercel Cron Jobs (defined in `vercel.json`).

   The cron job will:
   - Post original tweets (up to 5 per day)
   - Reply to all new mentions
   - Comment on popular tweets (up to 5 per day)

## Manual Trigger

You can manually trigger the automation by calling:

```bash
curl -X POST https://your-app.vercel.app/api/run-automation \
  -H "Authorization: Bearer YOUR_AUTOMATION_SECRET"
```

## Project Structure

```
├── api/
│   ├── cron.ts              # Vercel cron job endpoint
│   └── run-automation.ts    # Manual trigger endpoint
├── src/
│   ├── automation/
│   │   ├── scheduler.ts     # Cron scheduler
│   │   └── tasks/
│   │       ├── postTweets.ts     # Post original tweets
│   │       ├── replyMentions.ts  # Reply to mentions
│   │       └── commentTweets.ts  # Comment on tweets
│   ├── components/
│   │   └── Dashboard.tsx    # Dashboard UI
│   ├── services/
│   │   ├── twitter.ts       # Twitter API wrapper
│   │   ├── openai.ts        # OpenAI content generation
│   │   └── supabase.ts      # Database operations
│   └── App.tsx
├── vercel.json              # Vercel configuration
└── .env.example             # Environment template
```

## Database Schema

The app uses Supabase with these tables:

- **tweets**: Stores all posted tweets (original, replies, comments)
- **mentions**: Tracks received mentions and replies
- **automation_stats**: Daily statistics for the dashboard
- **last_processed**: Tracks last processed IDs to avoid duplicates

## Monitoring

- View the dashboard at your deployed URL
- Check Vercel logs for automation runs
- Monitor Twitter API rate limits
- Track OpenAI API usage

## Rate Limits

The app respects Twitter API rate limits:
- 5 original tweets per day (spread throughout the day)
- Unlimited replies to mentions
- 5 comments per day on popular tweets
- 30-second delay between original tweets
- 5-second delay between mention replies
- 10-second delay between comments

## Troubleshooting

1. **Twitter API Errors**
   - Verify your API keys are correct
   - Ensure your app has Read and Write permissions
   - Check rate limits in Twitter Developer Portal

2. **OpenAI API Errors**
   - Verify API key is active
   - Check billing and usage limits
   - Ensure GPT-4 access is enabled

3. **Cron Jobs Not Running**
   - Verify Vercel cron configuration
   - Check environment variables are set
   - Review Vercel function logs

## Security Notes

- Never commit your `.env` file
- Keep `AUTOMATION_SECRET` secure
- Regularly rotate API keys
- Monitor unusual activity

## Support

For issues or questions:
1. Check Vercel deployment logs
2. Review Twitter API documentation
3. Check OpenAI API status

## License

MIT
