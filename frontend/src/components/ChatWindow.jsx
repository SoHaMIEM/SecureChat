import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { useApi } from '../store/authStore';
import { getSocket } from '../services/socket';
import MessageBubble from './MessageBubble';
import MessageComposer from './MessageComposer';
import TypingIndicator from './TypingIndicator';
import { MessageSquare, Users } from 'lucide-react';

export default function ChatWindow() {
  const { activeConversation, messages, conversations, typingUsers } = useChatStore();
  const { user } = useAuthStore();
  const api = useApi();
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const conversation = conversations.find((c) => c._id === activeConversation);
  const conversationMessages = messages[activeConversation] || [];
  const isTyping = typingUsers[activeConversation] && 
    Object.keys(typingUsers[activeConversation]).length > 0;

  useEffect(() => {
    if (activeConversation) {
      // Safety check: only load if conversation exists in user's list
      const conversationExists = conversations.find(c => c._id === activeConversation);
      if (!conversationExists) {
        console.warn('Active conversation not found in user conversations, clearing selection');
        useChatStore.getState().setActiveConversation(null);
        return;
      }

      setLoading(true);
      api
        .get(`/conversations/${activeConversation}/messages`)
        .then((res) => {
          useChatStore.getState().setMessages(activeConversation, res.data.messages);
        })
        .catch((err) => {
          console.error('Failed to load messages:', err);
          // If 403, conversation doesn't belong to user - clear selection
          if (err.response?.status === 403) {
            useChatStore.getState().setActiveConversation(null);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [activeConversation, conversations, api]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages, isTyping]);

  const handleSendMessage = (text, attachments = []) => {
    const socket = getSocket();
    if (socket && activeConversation) {
      socket.emit('message:send', {
        conversationId: activeConversation,
        text,
        attachments,
      });
    }
  };

  const handleTyping = (isTyping) => {
    const socket = getSocket();
    if (socket && activeConversation) {
      if (isTyping) {
        socket.emit('typing:start', { conversationId: activeConversation });
      } else {
        socket.emit('typing:stop', { conversationId: activeConversation });
      }
    }
  };

  const otherParticipant = conversation?.participants.find((p) => p._id !== user._id);

  // Show empty state if no conversation selected OR conversation is invalid
  if (!activeConversation || !conversation || !otherParticipant) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/20 dark:to-primary-800/20 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-12 h-12 text-primary-600 dark:text-primary-400" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Select a conversation</h3>
          <p className="text-dark-600 dark:text-dark-400">
            Choose a conversation from the list to start chatting
          </p>
        </motion.div>
      </div>
    );
  }

  // Prepare display info for header
  const isGroup = conversation?.isGroup;
  const displayName = isGroup ? conversation.groupName : otherParticipant?.name;
  const displayAvatar = isGroup
    ? (conversation.groupAvatar || `https://ui-avatars.com/api/?name=${conversation.groupName}&background=6366f1&color=fff`)
    : (otherParticipant?.avatarUrl || `https://ui-avatars.com/api/?name=${otherParticipant?.name}`);
  
  const displayStatus = isGroup
    ? `${conversation.participants.length} members`
    : (otherParticipant?.isOnline ? 'Online' : 'Offline');

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat header */}
      <div className="p-4 border-b border-dark-200/50 dark:border-dark-700/50 glass-card">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={displayAvatar}
              alt={displayName}
              className="w-10 h-10 rounded-full"
            />
            {!isGroup && otherParticipant?.isOnline && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-dark-800" />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {isGroup && <Users className="w-4 h-4 text-primary-500" />}
              <h3 className="font-semibold">{displayName}</h3>
            </div>
            <p className="text-xs text-dark-500 dark:text-dark-400">
              {displayStatus}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
          </div>
        ) : conversationMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-dark-500 dark:text-dark-400">
            No messages yet. Start the conversation!
          </div>
        ) : (
          <AnimatePresence>
            {conversationMessages.map((message, index) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={message.senderId._id === user._id}
                isGroup={isGroup}
                showAvatar={
                  index === 0 ||
                  conversationMessages[index - 1].senderId._id !== message.senderId._id
                }
              />
            ))}
          </AnimatePresence>
        )}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Message composer */}
      <MessageComposer onSend={handleSendMessage} onTyping={handleTyping} />
    </div>
  );
}
