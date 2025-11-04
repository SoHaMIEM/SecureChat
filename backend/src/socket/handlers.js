const { verifyToken } = require('../middleware/auth');
const User = require('../models/User');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { predictThreat } = require('../services/modelClient');
const { sanitizeText } = require('../middleware/sanitize');

// Store connected users: userId -> socketId
const connectedUsers = new Map();

/**
 * Setup Socket.IO event handlers
 */
function setupSocketHandlers(io) {
  
  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }
      
      const decoded = verifyToken(token);
      if (!decoded) {
        return next(new Error('Authentication error: Invalid token'));
      }
      
      const user = await User.findById(decoded.userId);
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      
      socket.userId = user._id.toString();
      socket.user = user;
      next();
      
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });
  
  io.on('connection', async (socket) => {
    console.log(`✅ User connected: ${socket.user.name} (${socket.userId})`);
    
    // Store connection
    connectedUsers.set(socket.userId, socket.id);
    
    // Update user status
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: true,
      lastSeen: new Date(),
      socketId: socket.id
    });
    
    // Broadcast presence to other users
    socket.broadcast.emit('presence:update', {
      userId: socket.userId,
      isOnline: true
    });
    
    // Join user's conversation rooms
    const conversations = await Conversation.find({
      participants: socket.userId
    });
    conversations.forEach(conv => {
      socket.join(`conversation:${conv._id}`);
    });
    
    /**
     * Handle message sending with ML threat detection
     */
    socket.on('message:send', async (data) => {
      try {
        const { conversationId, text, attachments } = data;
        
        // Validate input
        if (!conversationId || !text) {
          socket.emit('message:error', { error: 'Invalid message data' });
          return;
        }
        
        // Sanitize text
        const sanitizedText = sanitizeText(text.trim());
        
        if (sanitizedText.length === 0 || sanitizedText.length > 10000) {
          socket.emit('message:error', { error: 'Invalid message length' });
          return;
        }
        
        // Verify conversation and permissions
        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
          socket.emit('message:error', { error: 'Conversation not found' });
          return;
        }
        
        if (!conversation.participants.some(p => p.toString() === socket.userId)) {
          socket.emit('message:error', { error: 'Access denied' });
          return;
        }
        
        // Create preliminary message
        const message = await Message.create({
          conversationId,
          senderId: socket.userId,
          text: sanitizedText,
          attachments: attachments || [],
          status: 'sent',
          flagged: false,
          threatScore: 0,
          threatLabel: 'safe'
        });
        
        // Call ML model service for threat detection
        console.log(`🧠 Analyzing message ${message._id}...`);
        const threatResult = await predictThreat(
          sanitizedText,
          socket.userId,
          conversationId
        );
        
        // Update message with threat detection results
        message.flagged = threatResult.flagged;
        message.threatScore = threatResult.threatScore;
        message.threatLabel = threatResult.threatLabel;
        message.modelMetadata = threatResult.modelMetadata;
        await message.save();
        
        // Update conversation
        conversation.lastMessage = message._id;
        conversation.updatedAt = new Date();
        await conversation.save();
        
        // Populate sender info
        await message.populate('senderId', 'name avatarUrl');
        
        // Emit to all participants in the conversation
        io.to(`conversation:${conversationId}`).emit('message:receive', {
          message: message.toObject()
        });
        
        // If flagged, send additional alert to recipients (not sender)
        if (message.flagged) {
          console.log(`⚠️  Message ${message._id} flagged as ${message.threatLabel}`);
          
          conversation.participants.forEach(participantId => {
            const participantIdStr = participantId.toString();
            
            // Don't send to sender
            if (participantIdStr !== socket.userId) {
              const recipientSocketId = connectedUsers.get(participantIdStr);
              if (recipientSocketId) {
                io.to(recipientSocketId).emit('message:flagged', {
                  messageId: message._id,
                  threatScore: message.threatScore,
                  threatLabel: message.threatLabel,
                  reasons: message.modelMetadata.reasons || []
                });
              }
            }
          });
        }
        
        // Send acknowledgment to sender
        socket.emit('message:ack', {
          messageId: message._id,
          status: 'delivered'
        });
        
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('message:error', { error: 'Failed to send message' });
      }
    });
    
    /**
     * Handle typing indicators
     */
    socket.on('typing:start', async (data) => {
      const { conversationId } = data;
      socket.to(`conversation:${conversationId}`).emit('typing', {
        userId: socket.userId,
        userName: socket.user.name,
        conversationId,
        isTyping: true
      });
    });
    
    socket.on('typing:stop', async (data) => {
      const { conversationId } = data;
      socket.to(`conversation:${conversationId}`).emit('typing', {
        userId: socket.userId,
        userName: socket.user.name,
        conversationId,
        isTyping: false
      });
    });
    
    /**
     * Handle presence updates
     */
    socket.on('presence:online', async () => {
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: true,
        lastSeen: new Date()
      });
      socket.broadcast.emit('presence:update', {
        userId: socket.userId,
        isOnline: true
      });
    });
    
    /**
     * Handle disconnection
     */
    socket.on('disconnect', async () => {
      console.log(`❌ User disconnected: ${socket.user.name} (${socket.userId})`);
      
      // Remove from connected users
      connectedUsers.delete(socket.userId);
      
      // Update user status
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date(),
        socketId: null
      });
      
      // Broadcast presence
      socket.broadcast.emit('presence:update', {
        userId: socket.userId,
        isOnline: false
      });
    });
  });
  
  // Periodic health check for model service
  setInterval(async () => {
    const { checkModelHealth } = require('../services/modelClient');
    const isHealthy = await checkModelHealth();
    if (!isHealthy) {
      console.warn('⚠️  Model service health check failed');
    }
  }, 60000); // Check every minute
}

module.exports = {
  setupSocketHandlers,
  connectedUsers
};
