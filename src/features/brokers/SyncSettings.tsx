import { useState, type ChangeEvent } from 'react';
import { AppIcon } from '@/design/Icons';

const SYNC_INTERVAL_OPTIONS = ['0.5', '1', '2', '4', '6', '12', '24'] as const;
type SyncInterval = (typeof SYNC_INTERVAL_OPTIONS)[number];

interface SyncSettingsState {
  autoSync: boolean;
  syncInterval: SyncInterval;
  notifyOnSync: boolean;
  notifyOnError: boolean;
}

interface SaveMessage {
  type: 'success' | 'error';
  text: string;
}

const isSyncInterval = (value: string): value is SyncInterval =>
  (SYNC_INTERVAL_OPTIONS as readonly string[]).includes(value);

/** Stub screen (D3) — convert as-is; save is local-only with no backend. */
const SyncSettings = () => {
  const [settings, setSettings] = useState<SyncSettingsState>({
    autoSync: true,
    syncInterval: '1', // hours
    notifyOnSync: true,
    notifyOnError: true
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<SaveMessage | null>(null);

  const handleChange = <K extends keyof SyncSettingsState>(key: K, value: SyncSettingsState[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setSaveMessage(null);
  };

  const handleSyncIntervalChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (isSyncInterval(value)) {
      handleChange('syncInterval', value);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Save to backend API
      await new Promise(resolve => setTimeout(resolve, 500));
      setSaveMessage({ type: 'success', text: 'Settings saved successfully' });
    } catch {
      setSaveMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <AppIcon name="settings" size={18} className="text-cp-muted" />
        <h2 className="text-xl font-medium text-cp-text tracking-tight">Sync Settings</h2>
      </div>

      <div className="space-y-4">
        {/* Auto Sync */}
        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-cp-text">
              Auto-sync holdings
            </label>
            <p className="text-xs text-cp-muted">
              Automatically sync broker data at regular intervals
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoSync}
              onChange={(e) => handleChange('autoSync', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-cp-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cp-accent"></div>
          </label>
        </div>

        {/* Sync Interval */}
        {settings.autoSync && (
          <div>
            <label className="block text-sm font-medium text-cp-text mb-2">
              Sync interval
            </label>
            <select
              value={settings.syncInterval}
              onChange={handleSyncIntervalChange}
              className="w-full px-3 py-2 bg-cp-card border border-cp-border rounded-cp text-cp-text focus:outline-none focus:ring-2 focus:ring-cp-accent/40 focus:border-cp-accent"
            >
              <option value="0.5">Every 30 minutes</option>
              <option value="1">Every 1 hour</option>
              <option value="2">Every 2 hours</option>
              <option value="4">Every 4 hours</option>
              <option value="6">Every 6 hours</option>
              <option value="12">Every 12 hours</option>
              <option value="24">Once a day</option>
            </select>
          </div>
        )}

        {/* Notifications */}
        <div className="space-y-3 pt-4 border-t border-cp-border">
          <h3 className="text-sm font-medium text-cp-text">Notifications</h3>

          <div className="flex items-center justify-between">
            <label className="text-sm text-cp-muted">
              Notify on sync completion
            </label>
            <input
              type="checkbox"
              checked={settings.notifyOnSync}
              onChange={(e) => handleChange('notifyOnSync', e.target.checked)}
              className="w-4 h-4 text-cp-accent border-cp-border rounded focus:ring-cp-accent"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm text-cp-muted">
              Notify on sync errors
            </label>
            <input
              type="checkbox"
              checked={settings.notifyOnError}
              onChange={(e) => handleChange('notifyOnError', e.target.checked)}
              className="w-4 h-4 text-cp-accent border-cp-border rounded focus:ring-cp-accent"
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-cp-border">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full px-4 py-2.5 bg-cp-accent text-white rounded-cp hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity flex items-center justify-center gap-2 font-medium text-[15px]"
          >
            <AppIcon name="check" size={16} />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </button>

          {saveMessage && (
            <div className={`mt-3 p-3 rounded-cp text-sm border ${
              saveMessage.type === 'success'
                ? 'bg-cp-canvas text-cp-gain border-cp-border'
                : 'bg-cp-canvas text-cp-loss border-cp-border'
            }`}>
              {saveMessage.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SyncSettings;
