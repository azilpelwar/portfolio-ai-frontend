import React, { useState } from 'react';
import { Globe, Calendar, DollarSign, Save } from 'lucide-react';

const PreferencesSection = () => {
  const [preferences, setPreferences] = useState({
    defaultCurrency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    numberFormat: '1,234.56'
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  const handleChange = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
    setSaveMessage(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Implement API call to save preferences
      await new Promise(resolve => setTimeout(resolve, 500));
      setSaveMessage({ type: 'success', text: 'Preferences saved successfully' });
    } catch (error) {
      setSaveMessage({ type: 'error', text: 'Failed to save preferences' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <h2 className="text-xl font-semibold text-neutral-900 mb-6">Preferences</h2>

      <div className="space-y-4">
        {/* Default Currency */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            <DollarSign className="w-4 h-4 inline mr-2" />
            Default Currency
          </label>
          <select
            value={preferences.defaultCurrency}
            onChange={(e) => handleChange('defaultCurrency', e.target.value)}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="USD">USD - US Dollar</option>
            <option value="CAD">CAD - Canadian Dollar</option>
            <option value="INR">INR - Indian Rupee</option>
            <option value="EUR">EUR - Euro</option>
            <option value="GBP">GBP - British Pound</option>
          </select>
          <p className="text-xs text-neutral-500 mt-1">
            This will be used for displaying totals and conversions
          </p>
        </div>

        {/* Date Format */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-2" />
            Date Format
          </label>
          <select
            value={preferences.dateFormat}
            onChange={(e) => handleChange('dateFormat', e.target.value)}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
            <option value="DD/MM/YYYY">DD/MM/YYYY (International)</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
          </select>
        </div>

        {/* Number Format */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            <Globe className="w-4 h-4 inline mr-2" />
            Number Format
          </label>
          <select
            value={preferences.numberFormat}
            onChange={(e) => handleChange('numberFormat', e.target.value)}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="1,234.56">1,234.56 (US)</option>
            <option value="1.234,56">1.234,56 (European)</option>
            <option value="1 234,56">1 234,56 (French)</option>
          </select>
        </div>

        {/* Save Button */}
        <div className="pt-4">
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
    </div>
  );
};

export default PreferencesSection;

