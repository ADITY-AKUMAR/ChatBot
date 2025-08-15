import styled from 'styled-components';
import { formatDistanceToNow } from 'date-fns';

const ContactItemContainer = styled.div`
  display: flex;
  padding: 12px 16px;
  border-bottom: 1px solid #F0F2F5;
  cursor: pointer;
  background-color: ${props => props.isactive ? '#F0F2F5' : 'transparent'};
  
  &:hover {
    background-color: #F5F6F6;
  }
`;

const Avatar = styled.div`
  width: 49px;
  height: 49px;
  border-radius: 50%;
  background-color: #DFE5E7;
  margin-right: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  color: #54656F;
  flex-shrink: 0;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ContactInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const ContactHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3px;
`;

const ContactName = styled.div`
  font-weight: ${props => props.hasunread ? '600' : '400'};
  color: #111B21;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MessageTime = styled.div`
  font-size: 12px;
  color: ${props => props.hasunread ? '#00A884' : '#8696A0'};
  white-space: nowrap;
  margin-left: 6px;
`;

const LastMessage = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const MessagePreview = styled.div`
  font-size: 13px;
  color: ${props => props.hasunread ? '#111B21' : '#8696A0'};
  font-weight: ${props => props.hasunread ? '500' : '400'};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
`;

const UnreadBadge = styled.div`
  background-color: #00A884;
  color: white;
  font-size: 12px;
  font-weight: 500;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  margin-left: 6px;
`;

const OnlineStatus = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #00A884;
  margin-left: 6px;
`;

const ContactItem = ({ contact, isActive, onClick }) => {
  const { name, lastMessage, unreadCount, online, profilePicture } = contact;
  
  // Format the last message time
  const formatMessageTime = (timestamp) => {
    if (!timestamp) return '';
    return formatDistanceToNow(new Date(timestamp), { addSuffix: false });
  };

  // Handle profile click to view details
  const handleProfileClick = (e) => {
    e.stopPropagation(); // Prevent triggering the parent onClick
    // Show profile details in a modal or navigate to profile page
    alert(`${name}'s Profile Details\n\nOnline Status: ${online ? 'Online' : 'Offline'}\nEmail: ${contact.email || 'Not Available'}\nPhone: ${contact.phone || 'Not Available'}`);
  };

  return (
    <ContactItemContainer isactive={isActive ? "true" : "false"} onClick={onClick}>
      <Avatar onClick={handleProfileClick} style={{ cursor: 'pointer' }}>
        {profilePicture ? (
          <img src={profilePicture} alt={name} />
        ) : (
          name.charAt(0).toUpperCase()
        )}
      </Avatar>
      
      <ContactInfo>
        <ContactHeader>
          <ContactName hasunread={unreadCount > 0 ? "true" : "false"}>{name}</ContactName>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {lastMessage && (
              <MessageTime hasunread={unreadCount > 0 ? "true" : "false"}>
                {formatMessageTime(lastMessage.createdAt)}
              </MessageTime>
            )}
            {online && <OnlineStatus />}
          </div>
        </ContactHeader>
        
        <LastMessage>
          <MessagePreview hasunread={unreadCount > 0 ? "true" : "false"}>
            {lastMessage ? (
              lastMessage.content
            ) : (
              'Click to start a conversation'
            )}
          </MessagePreview>
          {unreadCount > 0 && <UnreadBadge>{unreadCount}</UnreadBadge>}
        </LastMessage>
      </ContactInfo>
    </ContactItemContainer>
  );
};

export default ContactItem;