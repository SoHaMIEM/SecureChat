import { useState } from 'react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { Plus, Search, Users } from 'lucide-react';
import NewConversationModal from './NewConversationModal';

export default function ConversationList() {
  const { conversations, activeConversation, setActiveConversation } = useChatStore();
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const getOtherParticipant = (conv) => {
    return conv.participants.find((p) => p._id !== user._id);
  };

  // Filter conversations based on search
  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    const other = getOtherParticipant(conv);
    const name = conv.isGroup ? conv.groupName : (other?.name || '');
    const lastMessage = conv.lastMessage?.text || '';
    
    return name.toLowerCase().includes(query) || lastMessage.toLowerCase().includes(query);
  });

  return (
    <div className="w-full md:w-80 lg:w-96 border-r border-dark-200/50 dark:border-dark-700/50 flex flex-col bg-white/50 dark:bg-dark-800/50">
      <div className="p-4 border-b border-dark-200/50 dark:border-dark-700/50">
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-lg font-semibold flex-1">Messages</h2>
          <button 
            className="p-2 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors"
            onClick={() => setIsModalOpen(true)}
            title="New conversation"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            className="input-field pl-10 py-2 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-dark-100 dark:bg-dark-700 flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-dark-400" />
            </div>
            <p className="text-dark-600 dark:text-dark-400">
              {searchQuery ? 'No conversations found' : 'No conversations yet'}
            </p>
            {!searchQuery && (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="mt-4 btn-primary"
              >
                Start a conversation
              </button>
            )}
          </div>
        ) : (
          filteredConversations.map((conv, index) => {
            const other = getOtherParticipant(conv);
            const isActive = activeConversation === conv._id;
            
            // Determine display name and avatar
            const displayName = conv.isGroup 
              ? conv.groupName 
              : (other?.name || 'Unknown');
            
            const displayAvatar = conv.isGroup
              ? (conv.groupAvatar || `https://ui-avatars.com/api/?name=${conv.groupName}&background=6366f1&color=fff`)
              : (other?.avatarUrl || `https://ui-avatars.com/api/?name=${other?.name}`);
            
            // For groups, show participant count; for DMs, show online status
            const showOnlineIndicator = !conv.isGroup && other?.isOnline;

            return (
              <motion.button
                key={conv._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setActiveConversation(conv._id)}
                className={`w-full p-4 flex items-center gap-3 hover:bg-dark-50 dark:hover:bg-dark-700/50 transition-colors border-l-4 ${
                  isActive
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20'
                    : 'border-transparent'
                }`}
              >
                <div className="relative">
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-12 h-12 rounded-full"
                  />
                  {showOnlineIndicator && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-dark-800" />
                  )}
                  {conv.isGroup && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-primary-500 rounded-full border-2 border-white dark:border-dark-800 flex items-center justify-center text-white text-xs font-semibold">
                      {conv.participants.length}
                    </div>
                  )}
                </div>

                <div className="flex-1 text-left overflow-hidden">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium truncate">
                      {displayName}
                    </span>
                    {conv.lastMessage?.createdAt && (
                      <span className="text-xs text-dark-500 dark:text-dark-400">
                        {formatDistanceToNow(new Date(conv.lastMessage.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-dark-600 dark:text-dark-400 truncate">
                    {conv.lastMessage?.text || 'No messages yet'}
                  </p>
                </div>
              </motion.button>
            );
          })
        )}
      </div>

      <NewConversationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
