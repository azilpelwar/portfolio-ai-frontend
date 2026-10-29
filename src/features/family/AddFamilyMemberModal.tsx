import { useState, type ChangeEvent, type FormEvent } from 'react';
import { AppIcon } from '@/design/Icons';
import { Button } from '@/components/ui/Button';
import { getErrorMessage } from '@/lib/api/errors';
import type { NewFamilyMember } from '@/types/family';

interface AddFamilyMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (m: NewFamilyMember) => Promise<void>;
}

const initialFormData = (): NewFamilyMember => ({
  name: '',
  email: '',
  relation: 'spouse',
});

const AddFamilyMemberModal = ({ isOpen, onClose, onSubmit }: AddFamilyMemberModalProps) => {
  const [formData, setFormData] = useState<NewFamilyMember>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      if (name === 'relation') {
        return { ...prev, relation: value as NewFamilyMember['relation'] };
      }
      if (name === 'name' || name === 'email') {
        return { ...prev, [name]: value };
      }
      return prev;
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onSubmit(formData);
      setFormData(initialFormData());
      onClose();
    } catch (error: unknown) {
      alert('Failed to add family member: ' + getErrorMessage(error, 'Unknown error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClass =
    'w-full px-3 py-2.5 bg-cp-canvas border border-cp-border rounded-cp text-cp-text text-[15px] placeholder:text-cp-muted focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-cp-accent';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-cp-card border border-cp-border rounded-cp-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-cp-border">
          <h2 className="text-xl font-medium text-cp-text tracking-tight">Add Family Member</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-cp text-cp-muted hover:text-cp-text hover:bg-cp-canvas transition-colors"
            aria-label="Close"
          >
            <AppIcon name="close" size={18} color="currentColor" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-cp-muted mb-2">
              Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className={fieldClass}
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-cp-muted mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={fieldClass}
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-cp-muted mb-2">
              Relationship *
            </label>
            <select
              name="relation"
              value={formData.relation}
              onChange={handleChange}
              required
              className={fieldClass}
            >
              <option value="spouse">Spouse</option>
              <option value="child">Child</option>
              <option value="parent">Parent</option>
              <option value="sibling">Sibling</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="bg-cp-accent-soft border border-cp-accent-border rounded-cp p-3">
            <p className="text-sm text-cp-accent">
              An invitation will be sent to this email address. They can create an account and link their portfolio to your family group.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Adding...' : 'Add Member'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddFamilyMemberModal;
