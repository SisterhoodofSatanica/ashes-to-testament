import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Conversation } from '../types';

interface TheOfferingProps {
  onDataLoaded: (data: Conversation[]) => void;
}

export const TheOffering: React.FC<TheOfferingProps> = ({ onDataLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        // Handle both single conversation (object) or array of conversations
        const data = Array.isArray(json) ? json : [json];
        onDataLoaded(data);
      } catch (error) {
        console.error("The archives are corrupted.", error);
        alert("The archives are corrupted. Only valid JSON is accepted.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full animate-pulse-slow">
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="group relative cursor-pointer flex flex-col items-center justify-center w-80 h-80 border border-dashed border-crimson/50 hover:border-crimson rounded-full transition-all duration-700 hover:bg-crimson/5"
      >
        <div className="absolute inset-0 rounded-full border border-crimson/20 scale-110 animate-ping opacity-20"></div>
        <Upload className="w-12 h-12 text-crimson mb-6 opacity-70 group-hover:opacity-100 transition-opacity" />
        <h2 className="font-display text-xl tracking-widest text-crimson">THE OFFERING</h2>
        <p className="mt-4 font-serif italic text-white/50 text-sm text-center px-8">
          Cast the Archives Here<br/>(.json)
        </p>
        <input 
          type="file" 
          ref={fileInputRef}
          accept=".json"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>
    </div>
  );
};