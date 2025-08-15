import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { FiSend, FiSmile, FiPaperclip, FiImage, FiFile } from 'react-icons/fi';
import { useChat } from '../context/ChatContext';
import EmojiPicker from 'emoji-picker-react';

const InputContainer = styled.div`
  display: flex;
  align-items: center;
  background-color: #F0F2F5;
  padding: 10px 16px;
  position: relative;
`;

const EmojiPickerContainer = styled.div`
  position: absolute;
  bottom: 70px;
  left: 10px;
  z-index: 10;
  display: ${props => props.show ? 'block' : 'none'};
`;

const AttachmentMenu = styled.div`
  position: absolute;
  bottom: 70px;
  left: 60px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  display: ${props => props.show ? 'flex' : 'none'};
  flex-direction: column;
  padding: 8px;
  z-index: 10;
`;

const AttachmentOption = styled.div`
  display: flex;
  align-items: center;
  padding: 10px;
  cursor: pointer;
  border-radius: 5px;
  
  &:hover {
    background-color: #F0F2F5;
  }
  
  svg {
    margin-right: 10px;
  }
`;

const IconButton = styled.button`
  background: none;
  border: none;
  color: #54656F;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 10px;
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const InputField = styled.input`
  flex: 1;
  border: none;
  border-radius: 8px;
  padding: 9px 12px;
  font-size: 15px;
  background-color: white;
  outline: none;
`;

const MessageInput = () => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const { activeChat, sendNewMessage, setTypingStatus, sendFileMessage } = useChat();
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  
  // Focus input when active chat changes
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [activeChat]);
  
  // Handle typing status
  useEffect(() => {
    if (message && !isTyping && activeChat) {
      setIsTyping(true);
      setTypingStatus(activeChat._id, true);
    }
    
    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout
    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping && activeChat) {
        setIsTyping(false);
        setTypingStatus(activeChat._id, false);
      }
    }, 2000);
    
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [message, isTyping, activeChat, setTypingStatus]);
  
  const handleSendMessage = async () => {
    if (!message.trim() || !activeChat) return;
    
    try {
      await sendNewMessage(activeChat._id, message);
      setMessage('');
      setIsTyping(false);
      setTypingStatus(activeChat._id, false);
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };
  
  const handleEmojiClick = (emojiObject) => {
    setMessage(prevMessage => prevMessage + emojiObject.emoji);
    setShowEmojiPicker(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };
  
  const handleAttachmentClick = (type) => {
    setShowAttachments(false);
    if (fileInputRef.current) {
      fileInputRef.current.setAttribute('accept', type === 'image' ? 'image/*' : '*');
      fileInputRef.current.click();
    }
  };
  
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeChat) return;
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Determine message type based on file type
      const messageType = file.type.startsWith('image/') ? 'image' : 'file';
      
      // Send the file message
      await sendFileMessage(
        activeChat._id, 
        messageType,
        formData
      );
      
      // Reset the input
      e.target.value = '';
    } catch (err) {
      console.error('Error sending file:', err);
      if (err.message && err.message.includes('session has expired')) {
        alert('Your session has expired. Please log in again.');
        // Redirect to login page
        window.location.href = '/login';
      } else {
        alert(`Failed to send file: ${err.message || 'Unknown error'}. Please try again.`);
      }
    }
  };
  
  return (
    <InputContainer>
      <EmojiPickerContainer show={showEmojiPicker}>
        <EmojiPicker onEmojiClick={handleEmojiClick} />
      </EmojiPickerContainer>
      
      <AttachmentMenu show={showAttachments}>
        <AttachmentOption onClick={() => handleAttachmentClick('image')}>
          <FiImage /> Photo
        </AttachmentOption>
        <AttachmentOption onClick={() => handleAttachmentClick('file')}>
          <FiFile /> Document
        </AttachmentOption>
      </AttachmentMenu>
      
      <input 
        type="file" 
        ref={fileInputRef} 
        style={{ display: 'none' }} 
        onChange={handleFileChange} 
      />
      
      <IconButton 
        type="button"
        onClick={() => {
          setShowEmojiPicker(!showEmojiPicker);
          setShowAttachments(false);
        }}
      >
        <FiSmile />
      </IconButton>
      
      <IconButton 
        type="button"
        onClick={() => {
          setShowAttachments(!showAttachments);
          setShowEmojiPicker(false);
        }}
      >
        <FiPaperclip />
      </IconButton>
      
      <InputField
        ref={inputRef}
        type="text"
        placeholder="Type a message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyPress={handleKeyPress}
        disabled={!activeChat}
      />
      
      <IconButton 
        type="button" 
        onClick={handleSendMessage}
        disabled={!message.trim() || !activeChat}
      >
        <FiSend />
      </IconButton>
    </InputContainer>
  );
};

export default MessageInput;