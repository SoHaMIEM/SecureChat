import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, User, Users } from 'lucide-react';
import { useApi } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import toast from 'react-hot-toast';

export default function NewConversationModal({ isOpen, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isGroup, setIsGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const api = useApi();
  const { addConversation, setActiveConversation } = useChatStore();

  const handleSearch = async (query) => {
    setSearchQuery(query);
    
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const res = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
      setSearchResults(res.data.users || []);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search users');
    } finally {
      setIsSearching(false);
    }
  };

  const toggleUserSelection = (user) => {
    if (selectedUsers.find(u => u._id === user._id)) {
      setSelectedUsers(selectedUsers.filter(u => u._id !== user._id));
    } else {
      if (!isGroup && selectedUsers.length >= 1) {
        // For 1-on-1, only allow one user
        setSelectedUsers([user]);
      } else {
        setSelectedUsers([...selectedUsers, user]);
      }
    }
  };

  const handleCreateConversation = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Please select at least one user');
      return;
    }

    if (isGroup && !groupName.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    try {
      const res = await api.post('/conversations', {
        participantIds: selectedUsers.map(u => u._id),
        isGroup,
        groupName: isGroup ? groupName : null
      });

      const conversation = res.data.conversation;
      addConversation(conversation);
      setActiveConversation(conversation._id);
      
      toast.success(isGroup ? 'Group created!' : 'Conversation started!');
      handleClose();
    } catch (error) {
      console.error('Create conversation error:', error);
      toast.error('Failed to create conversation');
    }
  };

  const handleClose = () => {
    setSearchQuery('');
    setSearchResults([]);
    setSelectedUsers([]);
    setIsGroup(false);
    setGroupName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg glass-card p-6 max-h-[80vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">New Conversation</h2>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Group Toggle */}
          <div className="flex items-center gap-2 mb-4 p-3 bg-dark-50 dark:bg-dark-700/50 rounded-lg">
            <button
              onClick={() => {
                setIsGroup(false);
                setSelectedUsers(selectedUsers.slice(0, 1));
              }}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                !isGroup
                  ? 'bg-primary-500 text-white'
                  : 'hover:bg-dark-100 dark:hover:bg-dark-600'
              }`}
            >
              <User className="w-4 h-4 inline mr-2" />
              Direct Message
            </button>
            <button
              onClick={() => setIsGroup(true)}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                isGroup
                  ? 'bg-primary-500 text-white'
                  : 'hover:bg-dark-100 dark:hover:bg-dark-600'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Group Chat
            </button>
          </div>

          {/* Group Name (if group) */}
          {isGroup && (
            <div className="mb-4">
              <input
                type="text"
                placeholder="Group name..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="input-field"
              />
            </div>
          )}

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="input-field pl-10"
              autoFocus
            />
          </div>

          {/* Selected Users */}
          {selectedUsers.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {selectedUsers.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-2 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 rounded-full text-sm"
                >
                  <img
                    src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name}`}
                    alt={user.name}
                    className="w-5 h-5 rounded-full"
                  />
                  <span>{user.name}</span>
                  <button
                    onClick={() => toggleUserSelection(user)}
                    className="hover:text-red-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Search Results */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {isSearching ? (
              <div className="text-center py-8 text-dark-500">
                Searching...
              </div>
            ) : searchQuery.length < 2 ? (
              <div className="text-center py-8 text-dark-500">
                Type at least 2 characters to search
              </div>
            ) : searchResults.length === 0 ? (
              <div className="text-center py-8 text-dark-500">
                No users found
              </div>
            ) : (
              <div className="space-y-2">
                {searchResults.map((user) => {
                  const isSelected = selectedUsers.find(u => u._id === user._id);
                  
                  return (
                    <button
                      key={user._id}
                      onClick={() => toggleUserSelection(user)}
                      className={`w-full p-3 flex items-center gap-3 rounded-lg transition-colors ${
                        isSelected
                          ? 'bg-primary-100 dark:bg-primary-900/30 border-2 border-primary-500'
                          : 'hover:bg-dark-50 dark:hover:bg-dark-700/50 border-2 border-transparent'
                      }`}
                    >
                      <div className="relative">
                        <img
                          src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name}`}
                          alt={user.name}
                          className="w-10 h-10 rounded-full"
                        />
                        {user.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-dark-800" />
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-dark-500">{user.email}</div>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-primary-500 text-white flex items-center justify-center">
                          ✓
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-4 pt-4 border-t border-dark-200 dark:border-dark-700 flex gap-3">
            <button
              onClick={handleClose}
              className="flex-1 px-4 py-2 rounded-lg border border-dark-300 dark:border-dark-600 hover:bg-dark-50 dark:hover:bg-dark-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateConversation}
              disabled={selectedUsers.length === 0}
              className="flex-1 px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isGroup ? 'Create Group' : 'Start Chat'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
