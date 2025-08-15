import { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { FiMoreVertical, FiArrowLeft } from 'react-icons/fi';
import { useChat } from '../context/ChatContext';
import MessageItem from './MessageItem';
import MessageInput from './MessageInput';

const ChatAreaContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #EFEAE2;
  position: relative;
  
  @media (max-width: 768px) {
    display: ${props => props.activeChat ? 'flex' : 'none'};
  }
`;

const EmptyChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #F0F2F5;
  color: #667781;
  text-align: center;
  padding: 20px;
  
  h2 {
    margin-bottom: 10px;
    color: #41525D;
  }
  
  p {
    max-width: 500px;
    line-height: 1.5;
  }
`;

const ChatHeader = styled.div`
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background-color: #2c3e50;
  color: white;
  height: 60px;
  border-left: 1px solid #34495e;
`;

const BackButton = styled.div`
  display: none;
  margin-right: 10px;
  cursor: pointer;
  
  @media (max-width: 768px) {
    display: block;
  }
`;

const ContactInfo = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
`;

const Avatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #DFE5E7;
  margin-right: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  color: #54656F;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ContactDetails = styled.div`
  display: flex;
  flex-direction: column;
`;

const ContactName = styled.div`
  font-weight: 500;
  color: #111B21;
`;

const OnlineStatus = styled.div`
  font-size: 13px;
  color: #667781;
`;

const HeaderIcons = styled.div`
  display: flex;
  gap: 24px;
  color: #54656F;
  
  svg {
    cursor: pointer;
    font-size: 20px;
  }
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 50px;
  right: 15px;
  background-color: white;
  border-radius: 5px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  z-index: 10;
  display: ${props => props.show ? 'block' : 'none'};
`;

const MenuItem = styled.div`
  padding: 12px 15px;
  cursor: pointer;
  font-size: 14px;
  color: #54656F;
  
  &:hover {
    background-color: #F0F2F5;
  }
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
`;

const MessageDate = styled.div`
  align-self: center;
  background-color: #E1F2FA;
  color: #54656F;
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 5px;
  margin: 10px 0;
`;

const TypingIndicator = styled.div`
  font-size: 13px;
  color: #667781;
  font-style: italic;
  padding: 5px 10px;
`;

const ChatArea = () => {
  const { 
    activeChat, 
    messages, 
    loadMessages, 
    setActiveChatUser,
    typingUsers,
    deleteConversation
  } = useChat();
  
  const [showMenu, setShowMenu] = useState(false);
  
  const messagesEndRef = useRef(null);
  
  useEffect(() => {
    if (activeChat) {
      loadMessages(activeChat._id);
    }
  }, [activeChat, loadMessages]);
  
  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleBackClick = () => {
    setActiveChatUser(null);
  };
  
  // Group messages by date
  const groupMessagesByDate = () => {
    const groups = {};
    
    messages.forEach(msg => {
      const date = new Date(msg.createdAt).toLocaleDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(msg);
    });
    
    return groups;
  };
  
  const messageGroups = groupMessagesByDate();

  if (!activeChat) {
    return (
      <EmptyChatContainer>
        <h2>Chat Bot</h2>
        <p>Select a contact to start chatting</p>
      </EmptyChatContainer>
    );
  }

  return (
    <ChatAreaContainer activeChat={activeChat}>
      <ChatHeader>
        <BackButton onClick={handleBackClick}>
          <FiArrowLeft />
        </BackButton>
        
        <ContactInfo>
          <Avatar 
            onClick={() => {
              alert(`${activeChat.name}'s Profile Details\n\nOnline Status: ${activeChat.online ? 'Online' : 'Offline'}\nEmail: ${activeChat.email || 'Not Available'}\nPhone: ${activeChat.phone || 'Not Available'}`);
            }}
            style={{ cursor: 'pointer' }}
          >
            {activeChat.profilePicture ? (
              <img src={activeChat.profilePicture} alt={activeChat.name} />
            ) : (
              activeChat.name.charAt(0).toUpperCase()
            )}
          </Avatar>
          
          <ContactDetails>
            <ContactName>{activeChat.name}</ContactName>
            <OnlineStatus>
              {activeChat.online ? 'Online' : 'Offline'}
              {typingUsers && typingUsers[activeChat._id] && ' • typing...'}
            </OnlineStatus>
          </ContactDetails>
        </ContactInfo>
        
        <HeaderIcons>
          <FiMoreVertical onClick={() => setShowMenu(!showMenu)} />
          <DropdownMenu show={showMenu}>
            <MenuItem onClick={() => {
              if (window.confirm('Are you sure you want to clear this chat?')) {
                deleteConversation(activeChat._id);
              }
              setShowMenu(false);
            }}>Clear chat</MenuItem>
            <MenuItem onClick={() => {
              navigator.clipboard.writeText(activeChat.email || activeChat.phone || '');
              alert('Contact info copied!');
              setShowMenu(false);
            }}>Copy contact info</MenuItem>
          </DropdownMenu>
        </HeaderIcons>
      </ChatHeader>
      
      <MessagesContainer>
        {Object.entries(messageGroups).map(([date, msgs]) => (
          <div key={date}>
            <MessageDate>{date}</MessageDate>
            {msgs.map(msg => (
              <MessageItem key={msg._id} message={msg} />
            ))}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </MessagesContainer>
      
      <MessageInput />
    </ChatAreaContainer>
  );
};

export default ChatArea;