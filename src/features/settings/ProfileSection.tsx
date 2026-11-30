import { useState, type ChangeEvent } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { AppIcon } from '@/design/Icons';
import { Button } from '@/components/ui/Button';
import { getErrorMessage } from '@/lib/api/errors';

interface ProfileFormData {
  name: string;
  email: string;
}

// LAUNCH-HIDDEN: Edit Profile only fakes a save (TODO: API call) and Change Password has no handler.
// Name/email stay visible read-only; Clerk's account menu (avatar, top right) handles real edits.
const SHOW_PROFILE_EDIT = false;

const ProfileSection = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: user?.name || 'User',
    email: user?.email || '',
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Implement API call to update profile
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsEditing(false);
    } catch (error: unknown) {
      alert('Failed to save profile: ' + getErrorMessage(error, ''));
    } finally {
      setIsSaving(false);
    }
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, name: e.target.value }));
  };

  return (
    <div className="bg-cp-card border border-cp-border rounded-cp-md p-6">
      <h2 className="text-xl font-medium text-cp-text tracking-tight mb-6">Profile</h2>

      <div className="space-y-4">
        <div>
          <label className="flex items-center gap-2 text-[13px] font-medium text-cp-muted mb-2">
            <AppIcon name="user" size={16} color="currentColor" />
            Name
          </label>
          {isEditing ? (
            <input
              type="text"
              value={formData.name}
              onChange={handleNameChange}
              className="w-full px-3 py-2.5 bg-cp-canvas border border-cp-border rounded-cp text-cp-text focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-cp-accent"
            />
          ) : (
            <p className="text-cp-text">{formData.name}</p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-2 text-[13px] font-medium text-cp-muted mb-2">
            <AppIcon name="mail" size={16} color="currentColor" />
            Email
          </label>
          <p className="text-cp-text">{formData.email}</p>
          <p className="text-xs text-cp-muted mt-1">
            {SHOW_PROFILE_EDIT
              ? 'Email cannot be changed. Contact support if needed.'
              : 'To change your name, email or password, use Manage account in the avatar menu (top right).'}
          </p>
        </div>

        {SHOW_PROFILE_EDIT && (
          <div className="flex gap-3 pt-4">
            {isEditing ? (
              <>
                <Button variant="secondary" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSave}
                  disabled={isSaving}
                  loading={isSaving}
                  icon={<AppIcon name="save" size={16} color="currentColor" />}
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </>
            ) : (
              <Button variant="primary" onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            )}
          </div>
        )}

        {SHOW_PROFILE_EDIT && (
          <div className="pt-4 border-t border-cp-border">
            <button type="button" className="text-cp-accent hover:opacity-80 text-sm font-medium">
              Change Password
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileSection;
