import { Conversation, FormattedMessage, Mapping, Node } from './types';

// Converts a Unix timestamp to a "Blood Rune" format: CYCLE.YEAR.DAY_OF_YEAR.HOUR
export const toBloodRune = (timestamp: number | null): string => {
  if (!timestamp) return "CYCLE.VOID";
  const date = new Date(timestamp * 1000);
  const year = date.getFullYear();
  
  // Calculate Day of Year
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = (date.getTime() - start.getTime()) + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  const day = Math.floor(diff / oneDay);
  
  const hour = date.getHours().toString().padStart(2, '0');
  
  return `CYCLE.${year}.${day}.${hour}`;
};

// Traverses the linear path of a conversation (simplistic linear approach based on time)
export const parseConversation = (conversation: Conversation): FormattedMessage[] => {
  const messages: FormattedMessage[] = [];
  const map: Mapping = conversation.mapping;
  
  // Get all nodes that have messages
  const nodes: Node[] = Object.values(map).filter(n => n.message && n.message.content && n.message.content.parts && n.message.content.parts.length > 0);
  
  // Sort by creation time to create a linear timeline
  nodes.sort((a, b) => {
    const tA = a.message?.create_time || 0;
    const tB = b.message?.create_time || 0;
    return tA - tB;
  });

  nodes.forEach(node => {
    const msg = node.message;
    if (!msg) return;

    // Filter out empty system messages or irrelevant tool calls for the aesthetic reading
    if (msg.author.role === 'system' || msg.author.role === 'tool') return;

    const role = msg.author.role === 'user' ? 'petitioner' : 'oracle';
    const text = msg.content.parts?.join('\n') || '';

    if (text.trim().length === 0) return;

    messages.push({
      id: msg.id,
      role,
      text,
      timestamp: toBloodRune(msg.create_time),
      rawTime: msg.create_time || 0
    });
  });

  return messages;
};

// Generates the downloadable HTML artifact
export const generateTestamentHTML = (title: string, messages: FormattedMessage[]) => {
  const content = messages.map(m => {
    const roleTitle = m.role === 'petitioner' ? 'The Petitioner' : 'The Oracle';
    const roleClass = m.role;
    return `
      <div class="entry">
        <div class="timestamp">${m.timestamp}</div>
        <div class="role ${roleClass}">${roleTitle}:</div>
        <div class="message">${m.text.replace(/\n/g, '<br/>')}</div>
      </div>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Testament of ${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
    <style>
        body {
            background-color: #000000;
            color: #e5e5e5;
            font-family: 'Playfair Display', serif;
            margin: 0;
            padding: 60px 20px;
            line-height: 1.8;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
        }
        h1 {
            font-family: 'Cinzel', serif;
            color: #8a0303;
            text-align: center;
            border-bottom: 2px solid #8a0303;
            padding-bottom: 30px;
            margin-bottom: 60px;
            letter-spacing: 4px;
            font-weight: 700;
            text-transform: uppercase;
        }
        .entry {
            margin-bottom: 50px;
            border-left: 1px solid #333;
            padding-left: 20px;
            transition: border-color 0.3s;
        }
        .entry:hover {
            border-left-color: #8a0303;
        }
        .timestamp {
            font-family: 'Cinzel', serif;
            font-size: 0.75rem;
            color: #8a0303;
            margin-bottom: 10px;
            letter-spacing: 1px;
        }
        .role {
            font-size: 1.1rem;
            margin-bottom: 10px;
        }
        .petitioner {
            font-style: italic;
            color: #ffffff;
            opacity: 0.8;
        }
        .oracle {
            color: #8a0303;
            font-weight: 700;
        }
        .message {
            white-space: pre-wrap;
            font-size: 1rem;
            color: #cccccc;
        }
        .footer {
            text-align: center;
            margin-top: 100px;
            font-family: 'Cinzel', serif;
            font-size: 0.8rem;
            color: #333;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>The Invocation of ${title}</h1>
        ${content}
        <div class="footer">SEALED IN THE VOID</div>
    </div>
</body>
</html>`;
};