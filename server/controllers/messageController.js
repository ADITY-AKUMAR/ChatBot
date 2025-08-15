const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const fs = require('fs');
const path = require('path');

// @desc    Send a new message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { receiverId, content, messageType = 'text', fileUrl = '' } = req.body;
    
    if (!receiverId || !content) {
      return res.status(400).json({ message: 'Receiver ID and content are required' });
    }
    
    // Check if receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }
    
    // Create new message
    const newMessage = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      content,
      messageType,
      fileUrl
    });
    
    // Find or create conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, receiverId] }
    });
    
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, receiverId],
        lastMessage: newMessage._id,
        unreadCount: new Map([[receiverId.toString(), 1]])
      });
    } else {
      // Update last message and increment unread count
      conversation.lastMessage = newMessage._id;
      
      // Get current unread count for receiver
      const currentCount = conversation.unreadCount.get(receiverId.toString()) || 0;
      conversation.unreadCount.set(receiverId.toString(), currentCount + 1);
      
      await conversation.save();
    }
    
    // Populate sender info
    const populatedMessage = await Message.findById(newMessage._id)
      .populate('sender', 'name email profilePicture')
      .populate('receiver', 'name email profilePicture');
    
    res.status(201).json({
      message: populatedMessage,
      conversationId: conversation._id
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get messages between current user and another user
// @route   GET /api/messages/:userId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Find messages where current user is either sender or receiver
    // and the other user is either receiver or sender
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id }
      ],
      deletedFor: { $ne: req.user._id } // Don't show messages deleted by current user
    })
      .populate('sender', 'name email profilePicture')
      .populate('receiver', 'name email profilePicture')
      .sort({ createdAt: 1 });
    
    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Mark messages as read
// @route   PUT /api/messages/read/:userId
// @access  Private
const markMessagesAsRead = async (req, res) => {
  try {
    const senderId = req.params.userId;
    
    // Update all unread messages from sender to current user
    await Message.updateMany(
      { sender: senderId, receiver: req.user._id, read: false },
      { read: true, readAt: Date.now() }
    );
    
    // Find conversation and reset unread count for current user
    const conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, senderId] }
    });
    
    if (conversation) {
      conversation.unreadCount.set(req.user._id.toString(), 0);
      await conversation.save();
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a message (for current user only)
// @route   DELETE /api/messages/:messageId
// @access  Private
const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    // Check if user is sender or receiver
    if (message.sender.toString() !== req.user._id.toString() && 
        message.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this message' });
    }
    
    // Add user to deletedFor array
    message.deletedFor.push(req.user._id);
    await message.save();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Upload a file and send as message
// @route   POST /api/messages/upload
// @access  Private
const uploadFile = async (req, res) => {
  try {
    const { receiverId, messageType } = req.query;
    
    if (!receiverId || !messageType) {
      return res.status(400).json({ message: 'Receiver ID and message type are required' });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // Check if receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }
    
    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    // Create file URL
    const fileUrl = `/uploads/${req.file.filename}`;
    
    // Create new message
    const newMessage = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      content: req.file.originalname,
      messageType,
      fileUrl
    });
    
    // Find or create conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, receiverId] }
    });
    
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, receiverId],
        lastMessage: newMessage._id,
        unreadCount: new Map([[receiverId.toString(), 1]])
      });
    } else {
      // Update last message and increment unread count
      conversation.lastMessage = newMessage._id;
      
      // Get current unread count for receiver
      const currentCount = conversation.unreadCount.get(receiverId.toString()) || 0;
      conversation.unreadCount.set(receiverId.toString(), currentCount + 1);
      
      await conversation.save();
    }
    
    // Populate sender info
    const populatedMessage = await Message.findById(newMessage._id)
      .populate('sender', 'name email profilePicture')
      .populate('receiver', 'name email profilePicture');
    
    res.status(201).json({
      message: populatedMessage,
      conversationId: conversation._id
    });
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  markMessagesAsRead,
  uploadFile,
  deleteMessage
};