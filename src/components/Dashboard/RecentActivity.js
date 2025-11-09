import React from 'react';
import { Activity, Plus, RefreshCw, Link2, Edit, Trash2 } from 'lucide-react';

/**
 * RecentActivity Component
 * 
 * Expected Data Format:
 * [
 *   {
 *     id: number | string,           // Unique identifier
 *     type: string,                   // Activity type: 'sync', 'add', 'connect', 'update', 'delete'
 *     user: string,                   // User who performed the action (e.g., "John", "You")
 *     broker?: string,                // Broker name (for 'sync' and 'connect' types)
 *     symbol?: string,                // Stock symbol (for 'add', 'update', 'delete' types)
 *     shares?: number,                // Number of shares (for 'add', 'update' types)
 *     timestamp: string,              // ISO datetime string (e.g., "2025-10-27T10:30:00Z")
 *     description: string             // Human-readable description (e.g., "Synced TD Ameritrade holdings")
 *   }
 * ]
 * 
 * Example:
 * [
 *   {
 *     id: 1,
 *     type: 'sync',
 *     user: 'John',
 *     broker: 'TD Ameritrade',
 *     timestamp: '2025-10-27T10:30:00Z',
 *     description: 'Synced TD Ameritrade holdings'
 *   },
 *   {
 *     id: 2,
 *     type: 'add',
 *     user: 'You',
 *     symbol: 'AAPL',
 *     shares: 10,
 *     timestamp: '2025-10-27T09:30:00Z',
 *     description: 'Added 10 shares of AAPL'
 *   }
 * ]
 */
const RecentActivity = () => {
  // TODO: Fetch recent activity from API
  // Example: const [recentActivity, setRecentActivity] = useState([]);
  // useEffect(() => { loadRecentActivity(); }, []);
  const recentActivity = [];
  const getActivityIcon = (type) => {
    switch (type) {
      case 'sync':
        return <RefreshCw className="w-4 h-4" />;
      case 'add':
        return <Plus className="w-4 h-4" />;
      case 'connect':
        return <Link2 className="w-4 h-4" />;
      case 'update':
        return <Edit className="w-4 h-4" />;
      case 'delete':
        return <Trash2 className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'sync':
        return 'bg-blue-50 text-blue-600';
      case 'add':
        return 'bg-green-50 text-green-600';
      case 'connect':
        return 'bg-purple-50 text-purple-600';
      case 'update':
        return 'bg-yellow-50 text-yellow-600';
      case 'delete':
        return 'bg-red-50 text-red-600';
      default:
        return 'bg-gray-50 text-gray-600';
    }
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const then = new Date(timestamp);
    const seconds = Math.floor((now - then) / 1000);

    if (seconds < 60) return `${seconds} seconds ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
        <Activity className="w-5 h-5 text-gray-400" />
      </div>

      <div className="space-y-3">
        {recentActivity.slice(0, 5).map((activity) => (
          <div
            key={activity.id}
            className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <div className={`p-2 rounded-lg ${getActivityColor(activity.type)}`}>
              {getActivityIcon(activity.type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">
                {activity.description}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {getTimeAgo(activity.timestamp)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {recentActivity.length === 0 && (
        <p className="text-center text-gray-500 py-8">No recent activity</p>
      )}
    </div>
  );
};

export default RecentActivity;

