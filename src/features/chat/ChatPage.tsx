import { useChat } from '@/features/chat/useChat';
import { ChatView } from '@/features/chat/ChatView';

export function ChatPage() {
  const chat = useChat();
  return <ChatView {...chat} />;
}

export default ChatPage;
