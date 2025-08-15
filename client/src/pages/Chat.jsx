import { useEffect } from 'react';
import styled from 'styled-components';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import { useChat } from '../context/ChatContext';

const ChatContainer = styled.div`
  display: flex;
  height: 100vh;
  width: 100%;
  overflow: hidden;
  background-color: #34495e;
`;

const Chat = () => {
  const { loadContacts } = useChat();

  useEffect(() => {
    // Load user contacts when component mounts
    loadContacts();
  }, [loadContacts]);

  return (
    <ChatContainer>
      <Sidebar />
      <ChatArea />
    </ChatContainer>
  );
};

export default Chat;