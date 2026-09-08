import React, { useState } from 'react';
import { AppIcon } from '../../design/Icons';
import { Button } from '../Common/Button';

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
      <div className="flex-1 pr-4">
        <label className="text-sm font-medium text-cp-text">{label}</label>
        {description && (
          <p className="text-xs text-cp-muted mt-1">{description}</p>
        )}
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-cp-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cp-accent" />
      </label>
    </div>
  );

  return (
    <div className="bg-cp-card border border-cp-border rounded-cp-md p-6">
      <div className="flex items-center gap-2 mb-6">
        <AppIcon name="bell" size={20} color="var(--cp-text-muted)" />
        <h2 className="text-xl font-medium text-cp-text tracking-tight">Notifications</h2>
      </div>

      <div className="space-y-1 divide-y divide-cp-border">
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

      <div className="pt-6">
        <Button
          variant="primary"
          className="w-full"
          onClick={handleSave}
          disabled={isSaving}
          loading={isSaving}
          icon={<AppIcon name="save" size={16} color="currentColor" />}
        >
          {isSaving ? 'Saving...' : 'Save Preferences'}
        </Button>

        {saveMessage && (
          <div
            className={`mt-3 p-3 rounded-cp text-sm border ${
              saveMessage.type === 'success'
                ? 'bg-emerald-50 text-cp-gain border-emerald-200'
                : 'bg-red-50 text-cp-loss border-red-200'
            }`}
          >
            {saveMessage.text}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsSection;
