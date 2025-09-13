import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Send, Mic, Phone, Heart } from "lucide-react";
import counselorImage from "@assets/generated_images/Mental_health_counselor_portrait_e3007535.png";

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
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: inputMessage,
      timestamp: new Date(),
      language
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        message: language === 'hi' 
          ? 'मैं समझ सकता हूँ कि यह कितना कठिन हो सकता है। आपकी भावनाएँ महत्वपूर्ण हैं। क्या आप इसके बारे में और बताना चाहेंगे?' 
          : 'I understand this can be really challenging. Your feelings are valid and important. Would you like to share more about what\'s troubling you?',
        timestamp: new Date(),
        language
      };
      setMessages(prev => [...prev, aiResponse]);
    }, 1000);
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
            disabled={!inputMessage.trim()}
            size="icon"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}