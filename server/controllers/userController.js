const User = require('../models/User');
const Conversation = require('../models/Conversation');

// @desc    Get all users except current user
// @route   GET /api/users
// @access  Private
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select('-password')
      .sort({ name: 1 });
    
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user contacts (users with conversations)
// @route   GET /api/users/contacts
// @access  Private
const getUserContacts = async (req, res) => {
  try {
    // Find all conversations where current user is a participant
    const conversations = await Conversation.find({
      participants: req.user._id
    }).populate({
      path: 'participants',
      select: '-password',
      match: { _id: { $ne: req.user._id } }
    }).populate('lastMessage');
    
    // Extract contacts from conversations
    const contacts = conversations.map(conv => {
      const contact = conv.participants[0]; // The other user in the conversation
      return {
        _id: contact._id,
        name: contact.name,
        email: contact.email,
        profilePicture: contact.profilePicture,
        about: contact.about,
        isOnline: contact.isOnline,
        lastSeen: contact.lastSeen,
        lastMessage: conv.lastMessage,
        conversationId: conv._id,
        unreadCount: conv.unreadCount.get(req.user._id.toString()) || 0
      };
    });
    
    res.json(contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Search users by name or email
// @route   GET /api/users/search
// @access  Private
const searchUsers = async (req, res) => {
  try {
    const keyword = req.query.keyword
      ? {
          $or: [
            { name: { $regex: req.query.keyword, $options: 'i' } },
            { email: { $regex: req.query.keyword, $options: 'i' } }
          ],
          _id: { $ne: req.user._id }
        }
      : { _id: { $ne: req.user._id } };
    
    const users = await User.find(keyword).select('-password');
    
    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  getUserContacts,
  searchUsers
};