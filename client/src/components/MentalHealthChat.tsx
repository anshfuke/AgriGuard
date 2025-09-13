import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Send, Mic, Phone, Heart, AlertTriangle } from "lucide-react";
import counselorImage from "@assets/generated_images/Mental_health_counselor_portrait_e3007535.png";
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface ChatMessage {
  id: string;
  type: "user" | "bot" | "counselor";
  message: string;
  timestamp: Date;
  language?: "en" | "hi";
}

interface MentalHealthChatProps {
  onEmergencyCall?: () => void;
}

export default function MentalHealthChat({ onEmergencyCall }: MentalHealthChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'bot',
      message: 'Hello! I\'m here to support you. How are you feeling today? (नमस्ते! मैं आपकी मदद के लिए यहाँ हूँ। आज आप कैसा महसूस कर रहे हैं?)',
      timestamp: new Date(),
      language: 'en'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substring(2)}`);
  const [emergencyDetected, setEmergencyDetected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mutation for sending chat messages
  const chatMutation = useMutation({
    mutationFn: async (messageData: { message: string; sessionId: string; language: string }) => {
      const response = await fetch('/api/mental-health/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageData),
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      // Add AI response to messages
      const aiMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'bot',
        message: data.aiResponse.aiResponse || data.aiResponse.message || 'I apologize, but I\'m experiencing technical difficulties. Please try again.',
        timestamp: new Date(data.aiResponse.createdAt || Date.now()),
        language: data.aiResponse.language || language
      };
      setMessages(prev => [...prev, aiMessage]);

      // Handle emergency detection
      if (data.isEmergency) {
        setEmergencyDetected(true);
        // Show emergency alert
        if (onEmergencyCall) {
          setTimeout(() => {
            const shouldCallEmergency = window.confirm(
              language === 'hi' 
                ? 'मुझे लगता है कि आपको तुरंत सहायता की आवश्यकता हो सकती है। क्या आप हेल्पलाइन पर कॉल करना चाहेंगे?'
                : 'I sense you may need immediate support. Would you like to connect with our crisis helpline?'
            );
            if (shouldCallEmergency) {
              onEmergencyCall();
            }
          }, 2000);
        }
      }
    },
    onError: (error) => {
      console.error('Chat error:', error);
      // Add error message
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'bot',
        message: language === 'hi'
          ? 'माफ़ करें, मुझे कुछ तकनीकी समस्या हो रही है। कृपया फिर कोशिश करें या तत्काल सहायता के लिए हेल्पलाइन 1800-599-0019 पर कॉल करें।'
          : 'I apologize, but I\'m experiencing technical difficulties. Please try again or call our helpline at 1800-599-0019 for immediate assistance.',
        timestamp: new Date(),
        language
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || chatMutation.isPending) return;

    const messageText = inputMessage.trim();
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: messageText,
      timestamp: new Date(),
      language
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    // Send message to AI
    chatMutation.mutate({
      message: messageText,
      sessionId,
      language
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    console.log('Voice recording toggled:', !isRecording);
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'hi' : 'en');
    console.log('Language switched to:', language === 'en' ? 'hi' : 'en');
  };

  return (
    <Card className="h-96 flex flex-col" data-testid="card-mental-health-chat">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-primary" />
          Mental Health Support
        </CardTitle>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={toggleLanguage}
            data-testid="button-language-toggle"
          >
            {language === 'en' ? 'हिं' : 'EN'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onEmergencyCall}
            data-testid="button-emergency-call"
          >
            <Phone className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col gap-4 p-4">
        {emergencyDetected && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-800" data-testid="alert-emergency">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">
              {language === 'hi' 
                ? 'आपातकालीन सहायता उपलब्ध है। हेल्पलाइन: 1800-599-0019'
                : 'Emergency support is available. Helpline: 1800-599-0019'}
            </span>
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto space-y-3" data-testid="section-messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              data-testid={`message-${msg.type}-${msg.id}`}
            >
              {msg.type !== 'user' && (
                <Avatar className="w-8 h-8">
                  <AvatarImage src={counselorImage} alt="Mental health counselor" />
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
              )}
              <div
                className={`max-w-xs px-3 py-2 rounded-lg ${
                  msg.type === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                <p className="text-sm">{msg.message}</p>
                <span className="text-xs opacity-70">
                  {msg.timestamp.toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="flex gap-2">
          <Input
            placeholder={language === 'hi' ? 'अपना संदेश लिखें...' : 'Type your message...'}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
            disabled={chatMutation.isPending}
            data-testid="input-chat-message"
          />
          <Button
            variant={isRecording ? "destructive" : "outline"}
            size="icon"
            onClick={toggleRecording}
            data-testid="button-voice-toggle"
          >
            <Mic className="w-4 h-4" />
          </Button>
          <Button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || chatMutation.isPending}
            size="icon"
            data-testid="button-send-message"
          >
            <Send className={`w-4 h-4 ${chatMutation.isPending ? 'animate-pulse' : ''}`} />
          </Button>
          
          {chatMutation.isPending && (
            <div className="absolute inset-0 bg-background/50 flex items-center justify-center rounded-md">
              <div className="text-sm text-muted-foreground">
                {language === 'hi' ? 'AI उत्तर दे रही है...' : 'AI is responding...'}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}