export interface Author {
  role: 'user' | 'assistant' | 'system' | 'tool';
  name?: string;
  metadata?: any;
}

export interface ContentPart {
  content_type: string;
  parts?: string[];
}

export interface Message {
  id: string;
  author: Author;
  create_time: number | null;
  update_time: number | null;
  content: ContentPart;
  status: string;
  end_turn: boolean | null;
  weight: number;
  metadata?: any;
  recipient: string;
}

export interface Node {
  id: string;
  message?: Message | null;
  parent?: string | null;
  children: string[];
}

export interface Mapping {
  [key: string]: Node;
}

export interface Conversation {
  title: string;
  create_time: number;
  update_time: number;
  mapping: Mapping;
  current_node?: string;
}

export interface FormattedMessage {
  id: string;
  role: 'petitioner' | 'oracle' | 'system';
  text: string;
  timestamp: string; // The "Blood Rune"
  rawTime: number;
}