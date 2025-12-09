import React, { useMemo } from 'react';
import { Conversation } from '../types';
import { parseConversation, generateTestamentHTML } from '../utils';
import { ArrowLeft, Flame } from 'lucide-react';

interface TheInvocationProps {
  conversation: Conversation;
  onBack: () => void;
}

export const TheInvocation: React.FC<TheInvocationProps> = ({ conversation, onBack }) => {
  const messages = useMemo(() => parseConversation(conversation), [conversation]);

  const handleExport = () => {
    const html = generateTestamentHTML(conversation.title, messages);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Testament_of_${conversation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Navigation Header */}
      <div className="sticky top-0 z-10 bg-void/90 backdrop-blur-sm border-b border-crimson/20 p-6 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="group flex items-center gap-2 text-zinc-500 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="font-display text-xs tracking-widest">RETURN</span>
        </button>
        
        <div className="flex items-center gap-2">
           <Flame className="w-4 h-4 text-crimson animate-pulse" />
           <span className="font-display text-xs text-crimson tracking-[0.2em]">ACTIVE RITUAL</span>
        </div>
      </div>

      {/* Main Content Scroll */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <header className="text-center mb-24">
            <h1 className="font-display text-3xl md:text-5xl text-crimson font-bold tracking-[0.15em] leading-tight mb-4 uppercase">
              The Invocation of<br/>
              <span className="text-white border-b border-crimson/50 pb-2">{conversation.title}</span>
            </h1>
          </header>

          <div className="space-y-16">
            {messages.map((msg) => (
              <div key={msg.id} className="relative pl-6 border-l border-zinc-900 hover:border-crimson/60 transition-colors duration-500">
                {/* Blood Rune Timestamp */}
                <div className="absolute -top-6 left-0 font-display text-[0.6rem] text-crimson tracking-widest opacity-60">
                  {msg.timestamp}
                </div>

                {/* Role */}
                <div className={`font-serif text-lg mb-2 ${
                  msg.role === 'petitioner' ? 'text-white/80 italic' : 'text-crimson font-bold'
                }`}>
                  {msg.role === 'petitioner' ? 'The Petitioner:' : 'The Oracle:'}
                </div>

                {/* Content */}
                <div className="font-serif text-zinc-300 whitespace-pre-wrap leading-loose text-lg font-light">
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="h-32"></div>
        </div>
      </div>

      {/* Footer / Action */}
      <div className="absolute bottom-12 left-0 right-0 flex justify-center pointer-events-none">
        <button 
          onClick={handleExport}
          className="pointer-events-auto bg-void border border-crimson text-crimson font-display tracking-[0.2em] px-8 py-4 hover:bg-crimson hover:text-void transition-all duration-500 uppercase text-sm shadow-[0_0_30px_rgba(138,3,3,0.2)] hover:shadow-[0_0_50px_rgba(138,3,3,0.6)]"
        >
          Seal this Testament
        </button>
      </div>
    </div>
  );
};