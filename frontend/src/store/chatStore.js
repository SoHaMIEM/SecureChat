import { create } from 'zustand';

export const useChatStore = create((set, get) => ({
  conversations: [],
  messages: {},
  activeConversation: null,
  typingUsers: {},
  
  setConversations: (conversations) => set({ conversations }),
  
  addConversation: (conversation) => 
    set((state) => ({
      conversations: [conversation, ...state.conversations]
    })),
  
  setActiveConversation: (conversationId) =>
    set({ activeConversation: conversationId }),

  // Clear all chat data (call on logout)
  clearStore: () => 
    set({
      conversations: [],
      messages: {},
      activeConversation: null,
      typingUsers: {}
    }),

  // Update user online status in conversations
  updateUserPresence: (userId, isOnline) =>
    set((state) => ({
      conversations: state.conversations.map(conv => ({
        ...conv,
        participants: conv.participants.map(participant =>
          participant._id === userId
            ? { ...participant, isOnline }
            : participant
        )
      }))
    })),
  
  setMessages: (conversationId, messages) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: messages
      }
    })),
  
  addMessage: (conversationId, message) =>
    set((state) => {
      const existingMessages = state.messages[conversationId] || [];
      return {
        messages: {
          ...state.messages,
          [conversationId]: [...existingMessages, message]
        }
      };
    }),
  
  updateMessage: (messageId, updates) =>
    set((state) => {
      const newMessages = { ...state.messages };
      Object.keys(newMessages).forEach(convId => {
        newMessages[convId] = newMessages[convId].map(msg =>
          msg._id === messageId ? { ...msg, ...updates } : msg
        );
      });
      return { messages: newMessages };
    }),
  
  setTyping: (conversationId, userId, isTyping) =>
    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [conversationId]: isTyping
          ? { ...state.typingUsers[conversationId], [userId]: true }
          : Object.fromEntries(
              Object.entries(state.typingUsers[conversationId] || {})
                .filter(([id]) => id !== userId)
            )
      }
    })),
}));
