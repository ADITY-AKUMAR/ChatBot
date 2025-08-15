import { useState } from 'react';
import styled from 'styled-components';
import { FiSearch, FiX, FiUserPlus } from 'react-icons/fi';
import { searchUsers } from '../utils/api';
import { useChat } from '../context/ChatContext';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background-color: white;
  border-radius: 8px;
  width: 400px;
  max-width: 90%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ModalHeader = styled.div`
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #00A884;
  color: white;
`;

const ModalTitle = styled.h3`
  margin: 0;
  font-weight: 500;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SearchContainer = styled.div`
  padding: 16px;
  border-bottom: 1px solid #E9EDEF;
`;

const SearchInput = styled.div`
  display: flex;
  align-items: center;
  background-color: #F0F2F5;
  border-radius: 8px;
  padding: 0 12px;
  
  svg {
    color: #54656F;
    margin-right: 10px;
  }
  
  input {
    flex: 1;
    border: none;
    outline: none;
    padding: 10px 0;
    font-size: 15px;
    background-color: transparent;
  }
`;

const ResultsList = styled.div`
  flex: 1;
  overflow-y: auto;
  max-height: 300px;
`;

const ResultItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #E9EDEF;
  cursor: pointer;
  
  &:hover {
    background-color: #F0F2F5;
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
`;

const UserAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #DFE5E7;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  
  span {
    font-size: 18px;
    color: #54656F;
  }
`;

const UserName = styled.div`
  font-weight: 500;
`;

const AddButton = styled.button`
  background: none;
  border: none;
  color: #00A884;
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 20px;
`;

const NoResults = styled.div`
  padding: 20px;
  text-align: center;
  color: #54656F;
`;

const LoadingText = styled.div`
  padding: 20px;
  text-align: center;
  color: #54656F;
`;

const AddNewContact = ({ onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { loadContacts, setActiveChatUser } = useChat();

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await searchUsers(searchQuery);
      setSearchResults(response.data);
    } catch (err) {
      setError('Failed to search users');
      console.error('Search users error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleAddContact = async (user) => {
    try {
      // Start a conversation with this user by setting them as active chat
      setActiveChatUser(user);
      
      // Reload contacts to show the new contact
      await loadContacts();
      
      // Close the modal
      onClose();
    } catch (err) {
      console.error('Add contact error:', err);
    }
  };

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Add New Contact</ModalTitle>
          <CloseButton onClick={onClose}>
            <FiX />
          </CloseButton>
        </ModalHeader>
        
        <SearchContainer>
          <SearchInput>
            <FiSearch />
            <input 
              type="text" 
              placeholder="Search by name or email" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </SearchInput>
        </SearchContainer>
        
        <ResultsList>
          {loading ? (
            <LoadingText>Searching...</LoadingText>
          ) : error ? (
            <NoResults>{error}</NoResults>
          ) : searchResults.length > 0 ? (
            searchResults.map((user) => (
              <ResultItem key={user._id}>
                <UserInfo>
                  <UserAvatar>
                    <span>{user.name.charAt(0).toUpperCase()}</span>
                  </UserAvatar>
                  <UserName>{user.name}</UserName>
                </UserInfo>
                <AddButton onClick={() => handleAddContact(user)}>
                  <FiUserPlus />
                </AddButton>
              </ResultItem>
            ))
          ) : searchQuery ? (
            <NoResults>No users found</NoResults>
          ) : (
            <NoResults>Search for users to add</NoResults>
          )}
        </ResultsList>
      </ModalContent>
    </ModalOverlay>
  );
};

export default AddNewContact;