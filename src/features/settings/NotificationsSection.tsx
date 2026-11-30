import { useState } from 'react';
import { AppIcon } from '@/design/Icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { NotificationToggle } from '@/components/ui/NotificationToggle';

interface NotificationsState {
  emailOnPortfolioChanges: boolean;
  dailySummary: boolean;
  weeklyReport: boolean;
  brokerSync: boolean;
  priceAlerts: boolean;
  newsUpdates: boolean;
}

interface SaveMessage {
  type: 'success' | 'error';
  text: string;
}

const NotificationsSection = () => {
  const [notifications, setNotifications] = useState<NotificationsState>({
    emailOnPortfolioChanges: true,
    dailySummary: true,
    weeklyReport: false,
    brokerSync: true,
    priceAlerts: true,
    newsUpdates: false
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<SaveMessage | null>(null);

  const handleToggle = (key: keyof NotificationsState) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    setSaveMessage(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Implement API call to save notification preferences
      await new Promise(resolve => setTimeout(resolve, 500));
      setSaveMessage({ type: 'success', text: 'Notification preferences saved' });
    } catch {
      setSaveMessage({ type: 'error', text: 'Failed to save preferences' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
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
                : 'bg-cp-loss-soft text-cp-loss border-cp-loss-border'
            }`}
          >
            {saveMessage.text}
          </div>
        )}
      </div>
    </Card>
  );
};

export default NotificationsSection;
