import React, { useState } from 'react';
import { Bell, Save } from 'lucide-react';

const NotificationsSection = () => {
  const [notifications, setNotifications] = useState({
    emailOnPortfolioChanges: true,
    dailySummary: true,
    weeklyReport: false,
    brokerSync: true,
    priceAlerts: true,
    newsUpdates: false
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  const handleToggle = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    setSaveMessage(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Implement API call to save notification preferences
      await new Promise(resolve => setTimeout(resolve, 500));
      setSaveMessage({ type: 'success', text: 'Notification preferences saved' });
    } catch (error) {
      setSaveMessage({ type: 'error', text: 'Failed to save preferences' });
    } finally {
      setIsSaving(false);
    }
  };

  const NotificationToggle = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between py-3">
      <div className="flex-1">
        <label className="text-sm font-medium text-neutral-900">{label}</label>
        {description && (
          <p className="text-xs text-neutral-500 mt-1">{description}</p>
        )}
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
      </label>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center gap-2 mb-6">
        <Bell className="w-5 h-5 text-neutral-700" />
        <h2 className="text-xl font-semibold text-neutral-900">Notifications</h2>
      </div>

      <div className="space-y-1 divide-y divide-neutral-200">
        <NotificationToggle
          label="Portfolio changes"
          description="Get notified when your portfolio value changes significantly"
          checked={notifications.emailOnPortfolioChanges}
          onChange={() => handleToggle('emailOnPortfolioChanges')}
        />

        <NotificationToggle
          label="Daily summary"
          description="Receive a daily email with your portfolio performance"
          checked={notifications.dailySummary}
          onChange={() => handleToggle('dailySummary')}
        />

        <NotificationToggle
          label="Weekly report"
          description="Get a detailed weekly performance report"
          checked={notifications.weeklyReport}
          onChange={() => handleToggle('weeklyReport')}
        />

        <NotificationToggle
          label="Broker sync updates"
          description="Notify when broker data sync completes"
          checked={notifications.brokerSync}
          onChange={() => handleToggle('brokerSync')}
        />

        <NotificationToggle
          label="Price alerts"
          description="Get notified when holdings reach target prices"
          checked={notifications.priceAlerts}
          onChange={() => handleToggle('priceAlerts')}
        />

        <NotificationToggle
          label="News updates"
          description="Receive news about your holdings"
          checked={notifications.newsUpdates}
          onChange={() => handleToggle('newsUpdates')}
        />
      </div>

      {/* Save Button */}
      <div className="pt-6">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          <Save size={16} />
          {isSaving ? 'Saving...' : 'Save Preferences'}
        </button>

        {saveMessage && (
          <div className={`mt-3 p-3 rounded-lg text-sm ${
            saveMessage.type === 'success' 
              ? 'bg-accent-50 text-accent-800 border border-accent-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {saveMessage.text}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsSection;

