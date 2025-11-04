const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');

const router = express.Router();

/**
 * GET /api/conversations
 * Get all conversations for current user
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.userId
    })
      .populate('participants', 'name email avatarUrl lastSeen isOnline')
      .populate({
        path: 'lastMessage',
        populate: { path: 'senderId', select: 'name' }
      })
      .sort({ updatedAt: -1 });
    
    res.json({ conversations });
    
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

/**
 * POST /api/conversations
 * Create a new conversation
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { participantIds, isGroup, groupName } = req.body;
    
    // Validate participants
    if (!participantIds || !Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ error: 'Participants required' });
    }
    
    // Include current user
    const allParticipants = [...new Set([...participantIds, req.userId.toString()])];
    
    // For 1-on-1 chats, check if conversation already exists
    if (!isGroup && allParticipants.length === 2) {
      const existing = await Conversation.findOne({
        participants: { $all: allParticipants, $size: 2 },
        isGroup: false
      });
      
      if (existing) {
        return res.json({ conversation: existing });
      }
    }
    
    // Create conversation
    const conversation = await Conversation.create({
      participants: allParticipants,
      isGroup: isGroup || false,
      groupName: groupName || null,
      unreadCounts: {}
    });
    
    await conversation.populate('participants', 'name email avatarUrl lastSeen isOnline');
    
    res.status(201).json({ conversation });
    
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({ error: 'Failed to create conversation' });
  }
});

/**
 * GET /api/conversations/:id/messages
 * Get messages for a conversation
 */
router.get('/:id/messages', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 50, before } = req.query;
    
    // Verify user is participant
    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    if (!conversation.participants.includes(req.userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Build query
    const query = { conversationId: id };
    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }
    
    // Get messages
    const messages = await Message.find(query)
      .populate('senderId', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    res.json({ messages: messages.reverse() });
    
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

module.exports = router;
