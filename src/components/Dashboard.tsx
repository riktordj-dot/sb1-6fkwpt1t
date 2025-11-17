import { useEffect, useState } from 'react';
import { Activity, MessageSquare, Send, TrendingUp } from 'lucide-react';
import { getStats, getTodayStats, getRecentTweets, getRecentMentions } from '../services/supabase';

interface Stats {
  tweets_posted: number;
  mentions_replied: number;
  comments_posted: number;
  total_engagement: number;
}

interface Tweet {
  id: string;
  content: string;
  type: string;
  created_at: string;
  status: string;
}

interface Mention {
  id: string;
  author_username: string;
  content: string;
  replied: boolean;
  created_at: string;
}

export default function Dashboard() {
  const [todayStats, setTodayStats] = useState<Stats>({
    tweets_posted: 0,
    mentions_replied: 0,
    comments_posted: 0,
    total_engagement: 0,
  });
  const [weeklyStats, setWeeklyStats] = useState<any[]>([]);
  const [recentTweets, setRecentTweets] = useState<Tweet[]>([]);
  const [recentMentions, setRecentMentions] = useState<Mention[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 60000);
    return () => clearInterval(interval);
  }, []);

  async function loadDashboardData() {
    try {
      const [today, weekly, tweets, mentions] = await Promise.all([
        getTodayStats(),
        getStats(7),
        getRecentTweets(5),
        getRecentMentions(5),
      ]);

      setTodayStats(today);
      setWeeklyStats(weekly);
      setRecentTweets(tweets);
      setRecentMentions(mentions);
      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Twitter Automation Dashboard</h1>
          <p className="mt-2 text-gray-600">Monitor your automated Twitter activity</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Tweets Posted Today"
            value={todayStats.tweets_posted}
            icon={<Send className="w-6 h-6" />}
            color="blue"
            maxValue={5}
          />
          <StatCard
            title="Mentions Replied"
            value={todayStats.mentions_replied}
            icon={<MessageSquare className="w-6 h-6" />}
            color="green"
          />
          <StatCard
            title="Comments Posted Today"
            value={todayStats.comments_posted}
            icon={<Activity className="w-6 h-6" />}
            color="purple"
            maxValue={5}
          />
          <StatCard
            title="Total Engagement"
            value={todayStats.total_engagement}
            icon={<TrendingUp className="w-6 h-6" />}
            color="orange"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Tweets</h2>
            <div className="space-y-4">
              {recentTweets.length === 0 ? (
                <p className="text-gray-500 text-sm">No tweets posted yet</p>
              ) : (
                recentTweets.map((tweet) => (
                  <div key={tweet.id} className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-blue-600 uppercase">
                        {tweet.type}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(tweet.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 line-clamp-2">{tweet.content}</p>
                    <div className="mt-1">
                      <span className={`text-xs px-2 py-1 rounded ${
                        tweet.status === 'posted'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {tweet.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Mentions</h2>
            <div className="space-y-4">
              {recentMentions.length === 0 ? (
                <p className="text-gray-500 text-sm">No mentions received yet</p>
              ) : (
                recentMentions.map((mention) => (
                  <div key={mention.id} className="border-l-4 border-green-500 pl-4 py-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-900">
                        @{mention.author_username}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(mention.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 line-clamp-2">{mention.content}</p>
                    <div className="mt-1">
                      <span className={`text-xs px-2 py-1 rounded ${
                        mention.replied
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {mention.replied ? 'Replied' : 'Pending'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Weekly Activity</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tweets
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Replies
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comments
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {weeklyStats.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-sm text-gray-500 text-center">
                      No activity data yet
                    </td>
                  </tr>
                ) : (
                  weeklyStats.map((stat) => (
                    <tr key={stat.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(stat.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {stat.tweets_posted}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {stat.mentions_replied}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {stat.comments_posted}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'purple' | 'orange';
  maxValue?: number;
}

function StatCard({ title, value, icon, color, maxValue }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600',
    green: 'bg-green-500 text-green-600',
    purple: 'bg-purple-500 text-purple-600',
    orange: 'bg-orange-500 text-orange-600',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {value}
            {maxValue && <span className="text-lg text-gray-500">/{maxValue}</span>}
          </p>
        </div>
        <div className={`${colorClasses[color].split(' ')[0]} bg-opacity-10 p-3 rounded-lg`}>
          <div className={colorClasses[color].split(' ')[1]}>{icon}</div>
        </div>
      </div>
    </div>
  );
}
