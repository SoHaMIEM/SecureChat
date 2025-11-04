const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  text: {
    type: String,
    required: true,
    maxlength: 10000
  },
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'video', 'audio', 'file']
    },
    url: String,
    filename: String,
    size: Number
  }],
  // Threat detection fields
  flagged: {
    type: Boolean,
    default: false,
    index: true
  },
  threatScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 1
  },
  threatLabel: {
    type: String,
    enum: ['safe', 'spam', 'phishing', null],
    default: 'safe'
  },
  modelMetadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // Message status
  status: {
    type: String,
    enum: ['sending', 'sent', 'delivered', 'read', 'failed'],
    default: 'sent'
  },
  // Reactions
  reactions: {
    type: Map,
    of: [mongoose.Schema.Types.ObjectId],
    default: {}
  },
  // Reporting
  reportedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  reportCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for performance
messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1, createdAt: -1 });
messageSchema.index({ flagged: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
