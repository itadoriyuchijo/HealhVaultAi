import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Bot, Send, User, Trash2, Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Custom hook to handle SSE chat - adapted from Replit integration pattern
// but simplified for the specific UI needs
function useChat(conversationId: number | null) {
  const [messages, setMessages] = useState<any[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const queryClient = useQueryClient();

  // Load initial history
  useQuery({
    queryKey: ['/api/conversations', conversationId],
    enabled: !!conversationId,
    queryFn: async () => {
      const res = await fetch(`/api/conversations/${conversationId}`);
      if (!res.ok) return null;
      const data = await res.json();
      setMessages(data.messages || []);
      return data;
    }
  });

  const sendMessage = async (content: string) => {
    if (!conversationId) return;

    // Optimistic user message
    const tempUserMsg = { role: 'user', content, id: Date.now() };
    setMessages(prev => [...prev, tempUserMsg]);
    setIsStreaming(true);

    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) throw new Error('Failed to send');

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMsg = { role: 'assistant', content: '', id: Date.now() + 1 };
      
      setMessages(prev => [...prev, assistantMsg]);

      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              assistantMsg.content += data.content;
              setMessages(prev => {
                const newHistory = [...prev];
                newHistory[newHistory.length - 1] = { ...assistantMsg };
                return newHistory;
              });
            }
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsStreaming(false);
      queryClient.invalidateQueries({ queryKey: ['/api/conversations', conversationId] });
    }
  };

  return { messages, sendMessage, isStreaming, setMessages };
}

export default function AIAssistant() {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize conversation if none exists
  const { data: conversations } = useQuery({
    queryKey: ['/api/conversations'],
    queryFn: async () => {
      const res = await fetch('/api/conversations');
      return await res.json();
    }
  });

  const createConversation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Health Chat' })
      });
      return await res.json();
    },
    onSuccess: (data) => setActiveConversationId(data.id)
  });

  useEffect(() => {
    if (conversations && conversations.length > 0 && !activeConversationId) {
      setActiveConversationId(conversations[0].id);
    } else if (conversations && conversations.length === 0 && !activeConversationId) {
      createConversation.mutate();
    }
  }, [conversations, activeConversationId]);

  const { messages, sendMessage, isStreaming } = useChat(activeConversationId);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;
    sendMessage(input);
    setInput("");
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-200">
      {/* Chat Header */}
      <div className="bg-[#1A2332] text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg">Health Assistant</h2>
            <div className="flex items-center gap-2 text-xs text-blue-200/60">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Online
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={() => createConversation.mutate()}>
          <Trash2 className="h-5 w-5" />
        </Button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50" ref={scrollRef}>
        <div className="text-center py-8">
           <p className="text-sm text-gray-400">Today</p>
        </div>
        
        {messages.map((msg, idx) => (
          <motion.div 
            key={idx} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-end gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-blue-100' : 'bg-indigo-100'
            }`}>
              {msg.role === 'user' ? (
                <User className="h-4 w-4 text-blue-600" />
              ) : (
                <Bot className="h-4 w-4 text-indigo-600" />
              )}
            </div>
            
            <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
            </div>
          </motion.div>
        ))}

        {isStreaming && (
          <div className="flex items-center gap-2 text-gray-400 text-sm ml-12">
            <span className="animate-bounce">●</span>
            <span className="animate-bounce delay-100">●</span>
            <span className="animate-bounce delay-200">●</span>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="relative flex items-center">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Describe your symptoms or ask a health question..." 
            className="h-14 rounded-full pl-6 pr-24 bg-gray-50 border-gray-200 focus:bg-white transition-all shadow-sm"
          />
          <div className="absolute right-2 flex items-center gap-1">
             <Button variant="ghost" size="icon" className="rounded-full text-gray-400 hover:text-blue-600">
                <Mic className="h-5 w-5" />
             </Button>
             <Button 
               size="icon" 
               className="rounded-full bg-blue-600 hover:bg-blue-700 h-10 w-10 shadow-md shadow-blue-500/20"
               onClick={handleSend}
               disabled={!input.trim() || isStreaming}
             >
                <Send className="h-5 w-5" />
             </Button>
          </div>
        </div>
        <p className="text-xs text-center text-gray-400 mt-3">
          AI can make mistakes. Consult a medical professional for serious concerns.
        </p>
      </div>
    </div>
  );
}
