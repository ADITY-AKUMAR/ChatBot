import { useState } from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';
import { FiCheck, FiCheckCircle, FiTrash } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';

const MessageContainer = styled.div`
  display: flex;
  margin-bottom: 8px;
  justify-content: ${props => props.isSent ? 'flex-end' : 'flex-start'};
  width: 100%;
  text-align: ${props => props.isSent ? 'right' : 'left'};
`;

const MessageBubble = styled.div`
  max-width: 65%;
  padding: 8px 12px;
  border-radius: 7.5px;
  position: relative;
  word-wrap: break-word;
  white-space: pre-wrap;
  background-color: ${props => props.isSent ? '#3498db' : '#ecf0f1'};
  color: ${props => props.isSent ? '#fff' : '#333'};
  box-shadow: 0 1px 0.5px rgba(0, 0, 0, 0.13);
  float: ${props => props.isSent ? 'right' : 'left'};
  
  &:hover {
    .message-options {
      display: flex;
    }
  }
  
  @media (max-width: 768px) {
    max-width: 80%;
  }
`;

const MessageContent = styled.div`
  font-size: 14.2px;
  color: #111B21;
  margin-right: ${props => props.hasStatus ? '16px' : '4px'};
  white-space: pre-wrap;
  word-break: break-word;
`;

const MessageMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: 2px;
  gap: 4px;
`;

const MessageTime = styled.span`
  font-size: 11px;
  color: #667781;
  margin-left: 4px;
`;

const MessageStatus = styled.div`
  display: flex;
  align-items: center;
  color: ${props => props.isRead ? '#53BDEB' : '#667781'};
  font-size: 15px;
`;

const MessageOptions = styled.div`
  position: absolute;
  top: -20px;
  right: 0;
  background-color: white;
  border-radius: 4px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  display: none;
  align-items: center;
  padding: 3px;
  z-index: 10;
  
  svg {
    cursor: pointer;
    font-size: 16px;
    color: #54656F;
    margin: 0 5px;
    
    &:hover {
      color: #128C7E;
    }
  }
`;

const FileAttachment = styled.div`
  margin-bottom: 5px;
  
  img {
    max-width: 100%;
    max-height: 300px;
    border-radius: 5px;
    cursor: pointer;
  }
  
  a {
    color: #128C7E;
    text-decoration: none;
    display: flex;
    align-items: center;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const MessageItem = ({ message }) => {
  const { currentUser } = useAuth();
  const { deleteMessage } = useChat();
  const [showOptions, setShowOptions] = useState(false);
  
  const isSent = message.sender === currentUser?._id;
  
  const formatTime = (timestamp) => {
    return format(new Date(timestamp), 'h:mm a');
  };
  
  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      deleteMessage(message._id);
    }
  };

  return (
    <MessageContainer isSent={isSent}>
      <MessageBubble 
        isSent={isSent} 
        onMouseEnter={() => setShowOptions(true)}
        onMouseLeave={() => setShowOptions(false)}
      >
        {isSent && showOptions && (
          <MessageOptions className="message-options">
            <FiTrash onClick={handleDelete} title="Delete" />
          </MessageOptions>
        )}
        
        {message.type === 'image' && (
          <FileAttachment>
            <img src={message.fileUrl} alt="Attachment" />
            <div style={{ fontSize: '12px', color: '#667781', marginTop: '5px' }}>
              {message.fileUrl.split('/').pop()} - Screenshot preview
            </div>
          </FileAttachment>
        )}
        
        {message.type === 'file' && (
          <FileAttachment>
            <a href={message.fileUrl} target="_blank" rel="noopener noreferrer">
              Document: {message.fileUrl.split('/').pop()}
            </a>
            <div style={{ fontSize: '12px', color: '#667781', marginTop: '5px' }}>
              Document details shown here
            </div>
          </FileAttachment>
        )}
        
        <MessageContent hasStatus={isSent}>
          {message.content}
        </MessageContent>
        
        <MessageMeta>
          <MessageTime>{formatTime(message.createdAt)}</MessageTime>
          
          {isSent && (
            <MessageStatus isRead={message.isRead}>
              {message.isRead ? <FiCheckCircle /> : <FiCheck />}
            </MessageStatus>
          )}
        </MessageMeta>
      </MessageBubble>
    </MessageContainer>
  );
};

export default MessageItem;