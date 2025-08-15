import { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { getMessages, getUserContacts, markMessagesAsRead, sendMessage, sendFileMessage as apiSendFileMessage } from '../utils/api';

const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [socket, setSocket] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState({});
  const [typingUsers, setTypingUsers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize socket connection
  useEffect(() => {
    if (currentUser) {
      const newSocket = io('http://localhost:8082');
      setSocket(newSocket);

      // Join user's room for private messages
      newSocket.emit('join', currentUser._id);
      
      // Set user as online
      newSocket.emit('setOnline', currentUser._id);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [currentUser]);

  // Socket event listeners
  useEffect(() => {
    if (socket) {
      // Handle incoming messages
      socket.on('receiveMessage', (messageData) => {
        if (activeChat && activeChat._id === messageData.sender._id) {
          setMessages((prevMessages) => [...prevMessages, messageData.message]);
          // Mark message as read if it's from the active chat
          markMessagesAsRead(messageData.sender._id);
        } else {
          // Update unread count for this contact
          setContacts((prevContacts) => {
            return prevContacts.map((contact) => {
              if (contact._id === messageData.sender._id) {
                return {
                  ...contact,
                  unreadCount: (contact.unreadCount || 0) + 1,
                  lastMessage: messageData.message
                };
              }
              return contact;
            });
          });
        }
      });

      // Handle typing status
      socket.on('userTyping', ({ senderId, isTyping }) => {
        setTypingUsers((prev) => ({
          ...prev,
          [senderId]: isTyping
        }));
      });

      // Handle online status
      socket.on('userOnline', (userId) => {
        setOnlineUsers((prev) => ({
          ...prev,
          [userId]: true
        }));
      });

      return () => {
        socket.off('receiveMessage');
        socket.off('userTyping');
        socket.off('userOnline');
      };
    }
  }, [socket, activeChat]);

  // Load user contacts
  const loadContacts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getUserContacts();
      setContacts(response.data);
    } catch (err) {
      setError('Failed to load contacts');
      console.error('Load contacts error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load messages for active chat
  const loadMessages = async (userId) => {
    if (!userId) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await getMessages(userId);
      setMessages(response.data);
      
      // Mark messages as read
      await markMessagesAsRead(userId);
      
      // Update unread count for this contact
      setContacts((prevContacts) => {
        return prevContacts.map((contact) => {
          if (contact._id === userId) {
            return {
              ...contact,
              unreadCount: 0
            };
          }
          return contact;
        });
      });
    } catch (err) {
      setError('Failed to load messages');
      console.error('Load messages error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Send a new message
  const sendNewMessage = async (receiverId, content, messageType = 'text', fileUrl = '') => {
    try {
      setError(null);
      const response = await sendMessage({
        receiverId,
        content,
        messageType,
        fileUrl
      });
      
      // Add message to current chat
      setMessages((prevMessages) => [...prevMessages, response.data.message]);
      
      // Update last message in contacts
      setContacts((prevContacts) => {
        return prevContacts.map((contact) => {
          if (contact._id === receiverId) {
            return {
              ...contact,
              lastMessage: response.data.message
            };
          }
          return contact;
        });
      });
      
      return response.data;
    } catch (err) {
      setError('Failed to send message');
      console.error('Send message error:', err);
      throw err;
    }
  };

  // Set typing status
  const setTypingStatus = (receiverId, isTyping) => {
    if (socket && receiverId) {
      socket.emit('typing', { receiverId, isTyping });
    }
  };

  // Set active chat
  const setActiveChatUser = async (user) => {
    setActiveChat(user);
    if (user) {
      await loadMessages(user._id);
    }
  };

  // Send a file message
  const sendFileMessage = async (receiverId, messageType, formData) => {
    try {
      setError(null);
      const response = await apiSendFileMessage(receiverId, messageType, formData);
      
      // Add message to current chat
      setMessages((prevMessages) => [...prevMessages, response.data.message]);
      
      // Update last message in contacts
      setContacts((prevContacts) => {
        return prevContacts.map((contact) => {
          if (contact._id === receiverId) {
            return {
              ...contact,
              lastMessage: response.data.message
            };
          }
          return contact;
        });
      });
      
      return response.data;
    } catch (err) {
      setError('Failed to send file');
      console.error('Send file error:', err);
      throw err;
    }
  };

  // Delete conversation
  const deleteConversation = async (userId) => {
    try {
      setError(null);
      // Clear messages locally
      setMessages([]);
      return true;
    } catch (err) {
      setError('Failed to clear chat');
      console.error('Clear chat error:', err);
      throw err;
    }
  };

  const value = {
    contacts,
    activeChat,
    messages,
    onlineUsers,
    typingUsers,
    loading,
    error,
    loadContacts,
    loadMessages,
    sendNewMessage,
    sendFileMessage,
    deleteConversation,
    setTypingStatus,
    setActiveChatUser
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export default ChatContext;