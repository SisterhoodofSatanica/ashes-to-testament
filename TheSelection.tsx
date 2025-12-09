import React, { useMemo, useState } from 'react';
import { Conversation } from '../types';
import { Scroll, Search } from 'lucide-react';
import { toBloodRune } from '../utils';

interface TheSelectionProps {
  data: Conversation[];
  onSelect: (c: Conversation) => void;
  onReset: () => void;
}

export const TheSelection: React.FC<TheSelectionProps> = ({ data, onSelect, onReset }) => {
  const [search, setSearch] = useState('');

  // Sort by date descending
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => b.create_time - a.create_time);
  }, [data]);

  const filteredData = sortedData.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto px-6 py-12">
      <div className="flex justify-between items-end mb-12 border-b border-crimson/30 pb-4">
        <div>
          <h1 className="font-display text-3xl text-white tracking-[0.2em] mb-2">Forgotten Memories</h1>
          <p className="font-serif text-crimson/60 italic text-sm">Select a fragment to invoke.</p>
        </div>
        <button onClick={onReset} className="text-xs font-display text-zinc-600 hover:text-crimson transition-colors">
          ABANDON
        </button>
      </div>

      <div className="relative mb-8 group">
        <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 group-focus-within:text-crimson transition-colors" />
        <input 
          type="text" 
          placeholder="Search the void..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent border-b border-zinc-800 py-3 pl-8 text-white font-serif focus:outline-none focus:border-crimson transition-colors placeholder:text-zinc-700"
        />
      </div>

      <div className="flex-1 overflow-y-auto pr-4 space-y-2 pb-20">
        {filteredData.map((convo, idx) => (
          <div 
            key={convo.create_time + idx.toString()}
            onClick={() => onSelect(convo)}
            className="group cursor-pointer p-4 border-l border-transparent hover:border-crimson transition-all duration-500 hover:pl-6"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-display text-lg text-zinc-400 group-hover:text-white transition-colors duration-300">
                {convo.title || "Untitled Fragment"}
              </span>
              <Scroll className="w-4 h-4 text-zinc-800 group-hover:text-crimson opacity-0 group-hover:opacity-100 transition-all duration-500" />
            </div>
            <span className="font-display text-[0.65rem] text-crimson/40 group-hover:text-crimson transition-colors tracking-widest">
              {toBloodRune(convo.create_time)}
            </span>
          </div>
        ))}

        {filteredData.length === 0 && (
          <div className="text-center py-20 text-zinc-700 font-serif italic">
            The void returns nothing.
          </div>
        )}
      </div>
    </div>
  );
};