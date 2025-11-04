const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { sanitizeMessage } = require('../middleware/sanitize');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

const router = express.Router();

/**
 * POST /api/messages
 * Send a message (alternative to Socket.IO)
 */
router.post('/', authMiddleware, sanitizeMessage, async (req, res) => {
  try {
    const { conversationId, text, attachments } = req.body;
    
    // Verify conversation exists and user is participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    if (!conversation.participants.includes(req.userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Create message (ML detection will be handled by Socket.IO in real implementation)
    const message = await Message.create({
      conversationId,
      senderId: req.userId,
      text,
      attachments: attachments || [],
      status: 'sent'
    });
    
    // Update conversation
    conversation.lastMessage = message._id;
    conversation.updatedAt = new Date();
    await conversation.save();
    
    await message.populate('senderId', 'name avatarUrl');
    
    res.status(201).json({ message });
    
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

/**
 * PUT /api/messages/:id/react
 * Add reaction to message
 */
router.put('/:id/react', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { emoji } = req.body;
    
    if (!emoji) {
      return res.status(400).json({ error: 'Emoji required' });
    }
    
    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    // Add or remove reaction
    const reactions = message.reactions || new Map();
    const currentReactions = reactions.get(emoji) || [];
    
    const userIdStr = req.userId.toString();
    const index = currentReactions.findIndex(id => id.toString() === userIdStr);
    
    if (index > -1) {
      // Remove reaction
      currentReactions.splice(index, 1);
      if (currentReactions.length === 0) {
        reactions.delete(emoji);
      } else {
        reactions.set(emoji, currentReactions);
      }
    } else {
      // Add reaction
      currentReactions.push(req.userId);
      reactions.set(emoji, currentReactions);
    }
    
    message.reactions = reactions;
    await message.save();
    
    res.json({ message });
    
  } catch (error) {
    console.error('Error adding reaction:', error);
    res.status(500).json({ error: 'Failed to add reaction' });
  }
});

/**
 * POST /api/messages/:id/report
 * Report a flagged message
 */
router.post('/:id/report', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    // Add to reported list
    if (!message.reportedBy.includes(req.userId)) {
      message.reportedBy.push(req.userId);
      message.reportCount = message.reportedBy.length;
      await message.save();
    }
    
    // In production, trigger admin notification or moderation queue
    console.log(`Message ${id} reported by user ${req.userId}: ${reason}`);
    
    res.json({ message: 'Message reported successfully' });
    
  } catch (error) {
    console.error('Error reporting message:', error);
    res.status(500).json({ error: 'Failed to report message' });
  }
});

module.exports = router;
