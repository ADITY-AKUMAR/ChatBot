const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: new Map()
  }
}, { timestamps: true });

// Ensure participants are unique and limited to 2 for private chats
ConversationSchema.pre('save', function(next) {
  // Remove duplicates
  this.participants = [...new Set(this.participants.map(p => p.toString()))];
  
  // Ensure exactly 2 participants for private chat
  if (this.participants.length !== 2) {
    return next(new Error('A conversation must have exactly 2 participants'));
  }
  
  next();
});

module.exports = mongoose.model('Conversation', ConversationSchema);