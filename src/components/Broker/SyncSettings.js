import React, { useState } from 'react';
import { Settings, Save } from 'lucide-react';

const SyncSettings = () => {
  const [settings, setSettings] = useState({
    autoSync: true,
    syncInterval: '1', // hours
    notifyOnSync: true,
    notifyOnError: true
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setSaveMessage(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Save to backend API
      await new Promise(resolve => setTimeout(resolve, 500));
      setSaveMessage({ type: 'success', text: 'Settings saved successfully' });
    } catch (error) {
      setSaveMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-5 h-5 text-gray-700" />
        <h2 className="text-xl font-semibold text-gray-900">Sync Settings</h2>
      </div>

      <div className="space-y-4">
        {/* Auto Sync */}
        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-gray-900">
              Auto-sync holdings
            </label>
            <p className="text-xs text-gray-500">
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
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {/* Sync Interval */}
        {settings.autoSync && (
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Sync interval
            </label>
            <select
              value={settings.syncInterval}
              onChange={(e) => handleChange('syncInterval', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
        <div className="space-y-3 pt-4 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-900">Notifications</h3>
          
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-700">
              Notify on sync completion
            </label>
            <input
              type="checkbox"
              checked={settings.notifyOnSync}
              onChange={(e) => handleChange('notifyOnSync', e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-700">
              Notify on sync errors
            </label>
            <input
              type="checkbox"
              checked={settings.notifyOnError}
              onChange={(e) => handleChange('notifyOnError', e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-gray-200">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Save size={16} />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </button>

          {saveMessage && (
            <div className={`mt-3 p-3 rounded-lg text-sm ${
              saveMessage.type === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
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

