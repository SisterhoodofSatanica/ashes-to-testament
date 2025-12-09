import React, { useState } from 'react';
import { Conversation } from './types';
import { TheOffering } from './components/TheOffering';
import { TheSelection } from './components/TheSelection';
import { TheInvocation } from './components/TheInvocation';

const App: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedChat, setSelectedChat] = useState<Conversation | null>(null);

  // Simple state machine for the view
  const renderView = () => {
    if (conversations.length === 0) {
      return <TheOffering onDataLoaded={setConversations} />;
    }
    
    if (!selectedChat) {
      return (
        <TheSelection 
          data={conversations} 
          onSelect={setSelectedChat}
          onReset={() => setConversations([])} 
        />
      );
    }

    return (
      <TheInvocation 
        conversation={selectedChat} 
        onBack={() => setSelectedChat(null)} 
      />
    );
  };

  return (
    <div className="fixed inset-0 bg-void text-white overflow-hidden selection:bg-crimson selection:text-white">
      {/* Ambient noise or texture overlay could go here */}
      <div className="absolute inset-0 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10"></div>
      
      {/* Main content container */}
      <div className="relative z-10 h-full">
        {renderView()}
      </div>
    </div>
  );
};

export default App;