import { useState } from 'react';
import styled from 'styled-components';
import { FiSearch, FiMoreVertical, FiMessageSquare, FiUserPlus } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import ContactItem from './ContactItem';
import AddNewContact from './AddNewContact';

const SidebarContainer = styled.div`
  width: 30%;
  height: 100%;
  background-color: #FFFFFF;
  border-right: 1px solid #D1D7DB;
  display: flex;
  flex-direction: column;
  
  @media (max-width: 768px) {
    width: 100%;
    display: ${props => props.ismobilevisible ? 'flex' : 'none'};
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  background-color: #2c3e50;
  color: white;
  height: 60px;
`;

const ProfileSection = styled.div`
  display: flex;
  align-items: center;
`;

const ProfilePic = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #DFE5E7;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ProfileName = styled.span`
  font-weight: 500;
`;

const IconGroup = styled.div`
  display: flex;
  gap: 24px;
  color: #54656F;
  
  svg {
    cursor: pointer;
    font-size: 20px;
  }
`;

const SearchContainer = styled.div`
  padding: 8px 12px;
  background-color: #F0F2F5;
`;

const SearchInput = styled.div`
  display: flex;
  align-items: center;
  background-color: white;
  border-radius: 8px;
  padding: 0 8px;
  
  svg {
    color: #54656F;
    margin-right: 10px;
  }
  
  input {
    flex: 1;
    border: none;
    outline: none;
    padding: 8px 0;
    font-size: 15px;
  }
`;

const ContactsList = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const NoContacts = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #8696A0;
  padding: 20px;
  text-align: center;
  
  svg {
    font-size: 50px;
    margin-bottom: 15px;
    color: #DFE5E7;
  }
`;

const Sidebar = ({ isMobileVisible = true }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);
  const { currentUser, logout } = useAuth();
  const { contacts, setActiveChatUser, activeChat } = useChat();
  
  // Filter contacts based on search term
  const filteredContacts = contacts.filter(contact => 
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const handleContactClick = (contact) => {
    setActiveChatUser(contact);
  };
  
  const handleLogout = () => {
    logout();
  };

  return (
    <SidebarContainer ismobilevisible={isMobileVisible ? "true" : "false"}>
      <SidebarHeader>
        <ProfileSection>
          <ProfilePic>
            {currentUser?.profilePicture ? (
              <img src={currentUser.profilePicture} alt="Profile" />
            ) : (
              currentUser?.name?.charAt(0).toUpperCase()
            )}
          </ProfilePic>
          <ProfileName>{currentUser?.name}</ProfileName>
        </ProfileSection>
        
        <IconGroup>
          <FiUserPlus onClick={() => setShowAddContact(true)} title="Add New Contact" />
          <FiMessageSquare />
          <FiMoreVertical onClick={handleLogout} title="Logout" />
        </IconGroup>
      </SidebarHeader>
      
      <SearchContainer>
        <SearchInput>
          <FiSearch />
          <input 
            type="text" 
            placeholder="Search or start new chat" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchInput>
      </SearchContainer>
      
      <ContactsList>
        {filteredContacts.length > 0 ? (
          filteredContacts.map(contact => (
            <ContactItem 
              key={contact._id} 
              contact={contact} 
              isActive={activeChat?._id === contact._id}
              onClick={() => handleContactClick(contact)}
            />
          ))
        ) : (
          <NoContacts>
            <FiMessageSquare />
            <p>No contacts found</p>
            {searchTerm && <p>Try a different search term</p>}
          </NoContacts>
        )}
      </ContactsList>
      
      {showAddContact && (
        <AddNewContact onClose={() => setShowAddContact(false)} />
      )}
    </SidebarContainer>
  );
};

export default Sidebar;