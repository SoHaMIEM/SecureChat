import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Camera, Save } from 'lucide-react';
import { useAuthStore, useApi } from '../store/authStore';
import toast from 'react-hot-toast';

export default function ProfileModal({ isOpen, onClose }) {
  const { user } = useAuthStore();
  const api = useApi();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    avatarUrl: user?.avatarUrl || '',
    bio: user?.bio || ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.put('/users/profile', {
        name: formData.name.trim(),
        avatarUrl: formData.avatarUrl.trim() || null,
        bio: formData.bio.trim()
      });

      // Update user in auth store
      useAuthStore.setState({ user: res.data.user });
      
      toast.success('Profile updated successfully!');
      onClose();
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: user?.name || '',
      avatarUrl: user?.avatarUrl || '',
      bio: user?.bio || ''
    });
    onClose();
  };

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-md bg-white dark:bg-dark-800 rounded-2xl shadow-2xl p-6 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <User className="w-5 h-5" />
              Edit Profile
            </h2>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 pb-4">
            {/* Avatar Preview */}
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="relative">
                <img
                  src={formData.avatarUrl || `https://ui-avatars.com/api/?name=${formData.name}&size=128`}
                  alt="Avatar"
                  className="w-20 h-20 rounded-full border-4 border-primary-500/20"
                />
                <div className="absolute bottom-0 right-0 p-1.5 bg-primary-500 rounded-full border-2 border-white dark:border-dark-800">
                  <Camera className="w-3.5 h-3.5 text-white" />
                </div>
              </div>
            </div>

            {/* Name Input */}
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
                className="input-field"
                required
                minLength={2}
                maxLength={50}
              />
            </div>

            {/* Avatar URL Input */}
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Avatar URL
              </label>
              <input
                type="url"
                name="avatarUrl"
                value={formData.avatarUrl}
                onChange={handleChange}
                placeholder="https://example.com/avatar.jpg"
                className="input-field text-sm"
              />
              <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">
                Leave empty to use auto-generated avatar
              </p>
            </div>

            {/* Bio Input */}
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Bio
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
                className="input-field resize-none text-sm"
                rows={2}
                maxLength={200}
              />
              <p className="text-xs text-dark-500 dark:text-dark-400 mt-1 text-right">
                {formData.bio.length}/200
              </p>
            </div>

            {/* Email (Read-only) */}
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field opacity-60 cursor-not-allowed text-sm"
              />
              <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">
                Email cannot be changed
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 mt-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2.5 rounded-lg border border-dark-300 dark:border-dark-600 hover:bg-dark-50 dark:hover:bg-dark-700 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 font-medium"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
