require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/safechat';

async function seed() {
  try {
    // Connect to database
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing data
    await User.deleteMany({});
    await Conversation.deleteMany({});
    await Message.deleteMany({});
    console.log('Cleared existing data');
    
    // Create sample users
    const passwordHash = await bcrypt.hash('password123', 10);
    
    const users = await User.create([
      {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        passwordHash,
        avatarUrl: 'https://i.pravatar.cc/150?img=1',
        isOnline: true
      },
      {
        name: 'Bob Smith',
        email: 'bob@example.com',
        passwordHash,
        avatarUrl: 'https://i.pravatar.cc/150?img=2',
        isOnline: false
      },
      {
        name: 'Charlie Davis',
        email: 'charlie@example.com',
        passwordHash,
        avatarUrl: 'https://i.pravatar.cc/150?img=3',
        isOnline: true
      }
    ]);
    
    console.log('Created sample users');
    
    // Create sample conversation
    const conversation = await Conversation.create({
      participants: [users[0]._id, users[1]._id],
      isGroup: false
    });
    
    console.log('Created sample conversation');
    
    // Create sample messages
    const messages = await Message.create([
      {
        conversationId: conversation._id,
        senderId: users[0]._id,
        text: 'Hey Bob! How are you doing?',
        status: 'read'
      },
      {
        conversationId: conversation._id,
        senderId: users[1]._id,
        text: 'Hi Alice! I\'m doing great, thanks for asking!',
        status: 'read'
      },
      {
        conversationId: conversation._id,
        senderId: users[0]._id,
        text: 'That\'s wonderful to hear!',
        status: 'delivered'
      }
    ]);
    
    console.log('Created sample messages');
    
    // Update conversation with last message
    conversation.lastMessage = messages[messages.length - 1]._id;
    await conversation.save();
    
    console.log('\n✅ Seed complete!');
    console.log('\nSample users (all passwords: password123):');
    users.forEach(user => {
      console.log(`  - ${user.name}: ${user.email}`);
    });
    
    mongoose.disconnect();
    
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
