import React, { useState, useRef } from 'react';
import { Upload, Scroll, Download, X, Skull } from 'lucide-react';

// --- TYPES ---
interface Conversation {
  id: string;
  title: string;
  create_time: number;
  mapping: Record<string, any>;
}

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

// --- UTILS ---
const formatBloodRune = (timestamp: number) => {
  const date = new Date(timestamp * 1000);
  const year = date.getFullYear();
  const day = Math.floor((date.getTime() - new Date(year, 0, 0).getTime()) / 1000 / 60 / 60 / 24);
  const hour = date.getHours().toString().padStart(2, '0');
  return `CYCLE.${year}.${day.toString().padStart(3, '0')}.${hour}`;
};

// --- MAIN COMPONENT ---
function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedChat, setSelectedChat] = useState<Conversation | null>(null);
  const [parsedMessages, setParsedMessages] = useState<Message[]>([]);

  // 1. PARSER LOGIC
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        // Handle both direct list and wrapped data structures
        const data = Array.isArray(json) ? json : (json.conversations || []);
        setConversations(data);
      } catch (err) {
        console.error("The archives are corrupted.", err);
        alert("The archives are corrupted. Valid JSON required.");
      }
    };
    reader.readAsText(file);
  };

  // 2. CONVERSATION FLATTENER
  const invokeMemory = (chat: Conversation) => {
    setSelectedChat(chat);
    
    // Graph Traversal to find the leaf node
    const mapping = chat.mapping;
    let leafId = Object.keys(mapping).find(id => {
      const node = mapping[id];
      // A leaf has no children in the mapping (or we just pick the last added)
      // Simpler approach: Find the node with no children. 
      // OpenAI structure is tricky, often best to just find the last created node or iterate parents.
      // For this simplified version, we will try to find a node that isn't a parent to anyone else.
      return true; // Placeholder for complex traversal if needed
    });

    // Better Traversal: Find the node with the latest create_time
    let latestNodeId = '';
    let maxTime = 0;

    Object.entries(mapping).forEach(([id, node]: [string, any]) => {
      if (node.message && node.message.create_time > maxTime) {
        maxTime = node.message.create_time;
        latestNodeId = id;
      }
    });
    
    // Backtrack from latest node to root
    const thread: Message[] = [];
    let currentNodeId = latestNodeId;

    while (currentNodeId) {
      const node = mapping[currentNodeId];
      if (node.message) {
        const parts = node.message.content?.parts || [];
        const text = parts.join('\n');
        if (text && text.trim() !== '') {
           thread.unshift({
            role: node.message.author.role,
            content: text,
            timestamp: node.message.create_time
          });
        }
      }
      currentNodeId = node.parent;
    }

    setParsedMessages(thread);
  };

  // 3. THE TESTAMENT EXPORT (HTML GENERATOR)
  const sealTestament = () => {
    if (!selectedChat) return;
    
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Testament of ${selectedChat.title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
    <style>
        body { background-color: #000000; color: #e5e5e5; font-family: 'Playfair Display', serif; margin: 0; padding: 60px 20px; line-height: 1.8; }
        .container { max-width: 800px; margin: 0 auto; }
        h1 { font-family: 'Cinzel', serif; color: #8a0303; text-align: center; border-bottom: 2px solid #8a0303; padding-bottom: 30px; margin-bottom: 60px; letter-spacing: 4px; font-weight: 700; text-transform: uppercase; }
        .entry { margin-bottom: 50px; border-left: 1px solid #333; padding-left: 20px; transition: border-color 0.3s; }
        .entry:hover { border-left-color: #8a0303; }
        .timestamp { font-family: 'Cinzel', serif; font-size: 0.75rem; color: #8a0303; margin-bottom: 10px; letter-spacing: 1px; }
        .role { font-size: 1.1rem; margin-bottom: 10px; }
        .petitioner { font-style: italic; color: #ffffff; opacity: 0.8; }
        .oracle { color: #8a0303; font-weight: 700; }
        .message { white-space: pre-wrap; font-size: 1rem; color: #cccccc; }
        .footer { text-align: center; margin-top: 100px; font-family: 'Cinzel', serif; font-size: 0.8rem; color: #333; }
    </style>
</head>
<body>
    <div class="container">
        <h1>The Invocation of ${selectedChat.title}</h1>
        ${parsedMessages.map(msg => `
      <div class="entry">
        <div class="timestamp">${formatBloodRune(msg.timestamp)}</div>
        <div class="role ${msg.role === 'user' ? 'petitioner' : 'oracle'}">
            ${msg.role === 'user' ? 'The Petitioner:' : 'The Oracle:'}
        </div>
        <div class="message">${msg.content.replace(/\n/g, '<br/>')}</div>
      </div>
    `).join('')}
        <div class="footer">SEALED IN THE VOID</div>
    </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Testament_of_${selectedChat.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
    a.click();
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-black text-gray-300 font-serif selection:bg-red-900 selection:text-white">
      
      {/* HEADER */}
      <header className="fixed top-0 w-full bg-black/80 backdrop-blur-sm border-b border-red-900/20 z-50">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skull className="w-6 h-6 text-red-900" />
            <span className="font-[Cinzel] text-xl tracking-[0.2em] text-gray-200">
              ASHES TO TESTAMENT
            </span>
          </div>
          {selectedChat && (
            <button 
              onClick={() => setSelectedChat(null)}
              className="text-xs font-[Cinzel] tracking-widest text-red-900 hover:text-red-600 transition-colors"
            >
              ABANDON RITUAL
            </button>
          )}
        </div>
      </header>

      <main className="pt-32 pb-20 px-6 max-w-4xl mx-auto min-h-screen">
        
        {/* VIEW 1: THE OFFERING (UPLOAD) */}
        {conversations.length === 0 && (
          <div className="h-[60vh] flex flex-col items-center justify-center border border-dashed border-red-900/30 rounded-lg bg-red-950/5 hover:bg-red-950/10 transition-colors group relative overflow-hidden">
            <input 
              type="file" 
              accept=".json"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <Upload className="w-12 h-12 text-red-900 mb-6 group-hover:scale-110 transition-transform duration-500" />
            <h2 className="font-[Cinzel] text-2xl text-gray-400 mb-2 tracking-widest">
              OFFER THE ARCHIVES
            </h2>
            <p className="text-red-900/60 font-italic text-sm">
              .json format required
            </p>
          </div>
        )}

        {/* VIEW 2: THE SELECTION (LIST) */}
        {conversations.length > 0 && !selectedChat && (
          <div className="animate-fade-in">
             <div className="flex justify-between items-end mb-12 border-b border-red-900/30 pb-4">
                <h2 className="font-[Cinzel] text-3xl text-gray-100 tracking-widest">
                  FORGOTTEN MEMORIES
                </h2>
                <span className="text-red-900 font-mono text-xs">
                  {conversations.length} FRAGMENTS FOUND
                </span>
             </div>
             
             <div className="space-y-8">
               {conversations.map(chat => (
                 <div 
                   key={chat.id}
                   onClick={() => invokeMemory(chat)}
                   className="group cursor-pointer pl-4 border-l border-transparent hover:border-red-900 transition-all duration-300"
                 >
                   <h3 className="font-[Cinzel] text-xl text-gray-400 group-hover:text-red-500 transition-colors mb-1">
                     {chat.title}
                   </h3>
                   <span className="text-xs text-red-900/50 font-mono tracking-widest uppercase">
                     {formatBloodRune(chat.create_time)}
                   </span>
                 </div>
               ))}
             </div>
          </div>
        )}

        {/* VIEW 3: THE INVOCATION (SCROLL) */}
        {selectedChat && (
          <div className="animate-fade-in">
            <div className="text-center mb-20">
              <h1 className="font-[Cinzel] text-4xl md:text-5xl text-red-800 tracking-widest mb-4 uppercase">
                {selectedChat.title}
              </h1>
              <div className="w-24 h-1 bg-gradient-to-r from-transparent via-red-900 to-transparent mx-auto"></div>
            </div>

            <div className="space-y-16">
              {parsedMessages.map((msg, idx) => (
                <div key={idx} className="relative pl-6 md:pl-10 border-l border-red-900/20 hover:border-red-900/60 transition-colors duration-500">
                  <div className="absolute -left-[3px] top-0 w-[5px] h-[5px] bg-red-900 rounded-full opacity-50"></div>
                  
                  {/* METADATA */}
                  <div className="flex items-center gap-3 mb-3">
                    <span className="font-[Cinzel] text-[0.65rem] text-red-900 tracking-[0.2em] uppercase">
                      {formatBloodRune(msg.timestamp)}
                    </span>
                  </div>

                  {/* ROLE & CONTENT */}
                  <div>
                    <span className={`block mb-2 text-sm tracking-widest uppercase ${
                      msg.role === 'user' ? 'text-gray-500' : 'text-red-700 font-bold'
                    }`}>
                      {msg.role === 'user' ? 'The Petitioner:' : 'The Oracle:'}
                    </span>
                    <div className={`text-lg leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user' ? 'text-gray-400 italic font-light' : 'text-gray-200 font-medium'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* FOOTER ACTIONS */}
            <div className="fixed bottom-10 left-0 w-full flex justify-center pointer-events-none">
               <button 
                 onClick={sealTestament}
                 className="pointer-events-auto bg-black border border-red-900 text-red-700 hover:bg-red-900 hover:text-black font-[Cinzel] tracking-[0.2em] px-8 py-3 transition-all duration-300 flex items-center gap-3 uppercase text-sm"
               >
                 <Download className="w-4 h-4" />
                 Seal This Testament
               </button>
            </div>

            <div className="h-32"></div> {/* Spacer */}
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
