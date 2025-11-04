import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { initSocket, disconnectSocket, getSocket } from '../services/socket';
import { useApi } from '../store/authStore';
import ConversationList from '../components/ConversationList';
import ChatWindow from '../components/ChatWindow';
import Header from '../components/Header';
import toast from 'react-hot-toast';

export default function ChatPage() {
  const { token, user } = useAuthStore();
  const { setConversations, addMessage, setTyping, updateUserPresence } = useChatStore();
  const api = useApi();

  useEffect(() => {
    // Initialize Socket.IO
    const socket = initSocket(token);

    socket.on('connect', () => {
      console.log('✅ Connected to server');
    });

    socket.on('message:receive', ({ message }) => {
      addMessage(message.conversationId, message);
    });

    socket.on('message:flagged', ({ messageId, threatScore, threatLabel, reasons }) => {
      toast.custom((t) => (
        <div className={`glass-card p-4 max-w-md ${t.visible ? 'animate-slide-in' : 'opacity-0'}`}>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
              <span className="text-white text-lg">⚠️</span>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-red-600 dark:text-red-400">
                Suspicious Message Detected
              </h4>
              <p className="text-sm text-dark-600 dark:text-dark-400 mt-1">
                {threatLabel === 'phishing' ? 'Phishing attempt' : 'Spam content'} detected
                (Score: {(threatScore * 100).toFixed(0)}%)
              </p>
              {reasons && reasons.length > 0 && (
                <ul className="text-xs text-dark-500 dark:text-dark-500 mt-2 space-y-1">
                  {reasons.slice(0, 2).map((reason, i) => (
                    <li key={i}>• {reason}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ), { duration: 6000 });
    });

    socket.on('typing', ({ userId, userName, conversationId, isTyping }) => {
      if (userId !== user._id) {
        setTyping(conversationId, userId, isTyping);
      }
    });

    socket.on('presence:update', ({ userId, isOnline }) => {
      console.log(`User ${userId} is now ${isOnline ? 'online' : 'offline'}`);
      updateUserPresence(userId, isOnline);
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
    });

    // Load conversations
    api.get('/conversations').then((res) => {
      setConversations(res.data.conversations);
    }).catch((err) => {
      console.error('Failed to load conversations:', err);
      toast.error('Failed to load conversations');
    });

    return () => {
      disconnectSocket();
    };
  }, [token, user, setConversations, addMessage, setTyping, updateUserPresence, api]);

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <ConversationList />
        <ChatWindow />
      </div>
    </div>
  );
}
