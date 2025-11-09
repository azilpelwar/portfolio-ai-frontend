import React, { useState } from 'react';
import { Download, Trash2, AlertTriangle } from 'lucide-react';
import ProfileSection from './ProfileSection';
import PreferencesSection from './PreferencesSection';
import NotificationsSection from './NotificationsSection';

const SettingsPage = () => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleExportData = async () => {
    try {
    // TODO: Implement API call to export data
      alert('Data export will be available soon!');
    } catch (error) {
      alert('Failed to export data: ' + error.message);
    }
  };

  const handleDeleteAccount = async () => {
    try {
    // TODO: Implement API call to delete account
      alert('Account deletion will be available soon. Please contact support.');
      setShowDeleteConfirm(false);
    } catch (error) {
      alert('Failed to delete account: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Settings</h1>
              <p className="mt-1 text-sm text-neutral-500">
                Manage your account preferences and settings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Profile Section */}
          <ProfileSection />

          {/* Preferences Section */}
          <PreferencesSection />

          {/* Notifications Section */}
          <NotificationsSection />

          {/* Data & Privacy Section */}
          <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
            <h2 className="text-xl font-semibold text-neutral-900 mb-6">Data & Privacy</h2>

            <div className="space-y-4">
              {/* Export Data */}
              <div className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg">
                <div>
                  <h3 className="font-medium text-neutral-900">Export Portfolio Data</h3>
                  <p className="text-sm text-neutral-500 mt-1">
                    Download all your portfolio data in JSON format
                  </p>
                </div>
                <button
                  onClick={handleExportData}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <Download size={16} />
                  Export
                </button>
              </div>

              {/* Delete Account */}
              <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-medium text-red-900">Delete Account</h3>
                    <p className="text-sm text-red-700 mt-1">
                      Permanently delete your account and all associated data. This action cannot be undone.
                    </p>
                    {!showDeleteConfirm ? (
                      <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 text-sm"
                      >
                        <Trash2 size={16} />
                        Delete Account
                      </button>
                    ) : (
                      <div className="mt-3 space-y-3">
                        <p className="text-sm font-medium text-red-900">
                          Are you absolutely sure? This cannot be undone.
                        </p>
                        <div className="flex gap-3">
                          <button
                            onClick={handleDeleteAccount}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                          >
                            Yes, Delete My Account
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(false)}
                            className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;

