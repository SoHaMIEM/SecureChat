import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Moon, Sun, MessageSquare, Settings } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import ProfileModal from './ProfileModal';

export default function Header() {
  const { user, logout, theme, toggleTheme } = useAuthStore();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="glass-card border-b border-dark-200/50 dark:border-dark-700/50"
    >
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              SafeChat
            </h1>
            <p className="text-xs text-dark-500 dark:text-dark-400">
              AI-Protected Messaging
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors"
            title="Edit profile"
          >
            <img
              src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${user?.name}`}
              alt={user?.name}
              className="w-8 h-8 rounded-full"
            />
            <span className="text-sm font-medium hidden md:block">
              {user?.name}
            </span>
          </button>

          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="p-2 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors"
            title="Edit profile"
          >
            <Settings className="w-5 h-5" />
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors"
            title="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon className="w-5 h-5" />
            ) : (
              <Sun className="w-5 h-5" />
            )}
          </button>

          <button
            onClick={logout}
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      <ProfileModal 
        isOpen={isProfileModalOpen} 
        onClose={() => setIsProfileModalOpen(false)} 
      />
    </motion.header>
  );
}
