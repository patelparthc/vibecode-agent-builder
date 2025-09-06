import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogActions, Button, Input, Text, H3 } from '@salt-ds/core';
import { useFlowStore } from '../store/flowStore';

// CSS animation keyframes for dialog
const dialogAnimationStyles = `
  @keyframes fadeInOverlay {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
  
  @keyframes slideInScale {
    0% {
      opacity: 0;
      transform: scale(0.8) translateY(20px);
    }
    100% {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }
  
  @keyframes fadeInMessage {
    0% {
      opacity: 0;
      transform: translateY(10px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes slideUpFadeIn {
    0% {
      opacity: 0;
      transform: translateY(20px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

// Inject styles into document head
if (typeof document !== 'undefined' && !document.getElementById('chat-dialog-animations')) {
  const style = document.createElement('style');
  style.id = 'chat-dialog-animations';
  style.textContent = dialogAnimationStyles;
  document.head.appendChild(style);
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const ChatTestDialog: React.FC = () => {
  const { isTestingAgent, isTestingFullSystem, stopTest, nodes } = useFlowStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const isOpen = isTestingAgent || isTestingFullSystem;
  
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      // Initialize with a welcome message
      const welcomeMessage: Message = {
        id: 'welcome',
        text: getWelcomeMessage(),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
      setInputText('');
    }
  }, [isOpen, isTestingAgent, isTestingFullSystem]);

  const getWelcomeMessage = () => {
    if (isTestingAgent) {
      const agentNode = nodes.find(n => n.id === isTestingAgent);
      const agentName = agentNode?.data.name || 'Agent';
      return `🧪 **Testing Agent: ${agentName}**\n\nYou're now testing this individual agent. The system will simulate responses from this agent and its connected components.\n\nHow can I help you test this agent?`;
    } else if (isTestingFullSystem) {
      return `🌐 **Testing Full System**\n\nYou're now testing the complete agentic system. All agents, models, and tools in your flow will participate in the simulation.\n\nWhat would you like to test with the full system?`;
    }
    return '';
  };

  const getTestingIndicator = () => {
    if (isTestingAgent) {
      const agentNode = nodes.find(n => n.id === isTestingAgent);
      const agentName = agentNode?.data.name || 'Agent';
      return `🧪 Testing Agent: ${agentName}`;
    } else if (isTestingFullSystem) {
      return `🌐 Testing Full System`;
    }
    return '';
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    // Simulate processing delay
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getSimulatedResponse(inputText),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
      setIsLoading(false);
    }, 1000 + Math.random() * 2000); // 1-3 second delay
  };

  const getSimulatedResponse = (userInput: string) => {
    if (isTestingAgent) {
      const agentNode = nodes.find(n => n.id === isTestingAgent);
      const agentType = (agentNode?.data as any)?.type || 'llm';
      
      if (agentType === 'llm') {
        return `🤖 **LLM Agent Response**\n\nI'm simulating the response from your LLM agent. Based on your input "${userInput}", here's how this agent would process it:\n\n✅ Input received and parsed\n🧠 Processing with configured model parameters\n📝 Generating contextual response\n\nThis is a simulated response demonstrating how your agent would handle this type of input. The actual implementation would connect to your configured LLM provider.`;
      } else if (agentType === 'sequential') {
        return `🔄 **Sequential Agent Response**\n\nExecuting sequential workflow for: "${userInput}"\n\n1. ✅ Step 1: Input validation\n2. ✅ Step 2: Data processing\n3. ✅ Step 3: Result generation\n\nSequential execution completed successfully.`;
      } else if (agentType === 'parallel') {
        return `⚡ **Parallel Agent Response**\n\nProcessing "${userInput}" across multiple parallel tasks:\n\n🟢 Task A: Completed (0.8s)\n🟢 Task B: Completed (1.2s)\n🟢 Task C: Completed (0.9s)\n\nAll parallel tasks completed. Results merged successfully.`;
      }
    } else if (isTestingFullSystem) {
      return `🌐 **Full System Response**\n\nProcessing "${userInput}" through your complete agentic system:\n\n🤖 Agent coordination initiated\n🧠 Models processing request\n🔧 Tools executed as needed\n📊 Results aggregated\n\nSystem simulation shows successful coordination between all components. In production, this would involve actual API calls and real processing across your configured agents, models, and tools.`;
    }
    
    return `This is a simulated response to: "${userInput}"`;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      animation: 'fadeInOverlay 0.3s ease-out'
    }}>
      <div style={{
        width: '90vw',
        height: '90vh',
        backgroundColor: 'var(--salt-container-primary-background)',
        borderRadius: '12px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        animation: 'slideInScale 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid var(--salt-separable-secondary-borderColor)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--salt-container-secondary-background)',
        }}>
          <div>
            <H3 style={{ margin: 0 }}>
              {getTestingIndicator()}
            </H3>
            <Text style={{ margin: '4px 0 0 0', color: 'var(--salt-content-secondary-foreground)' }}>
              Interactive testing environment
            </Text>
          </div>
          <Button
            variant="secondary"
            onClick={stopTest}
            style={{
              minWidth: '32px',
              padding: '8px',
            }}
            title="Close test dialog"
          >
            ✕
          </Button>
        </div>

        {/* Messages Area */}
        <div style={{
          flex: 1,
          padding: '24px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}>
          {messages.map((message) => (
            <div
              key={message.id}
              style={{
                display: 'flex',
                justifyContent: message.isUser ? 'flex-end' : 'flex-start',
                animation: 'fadeInMessage 0.3s ease-out'
              }}
            >
              <div style={{
                maxWidth: '70%',
                padding: '12px 16px',
                borderRadius: '12px',
                backgroundColor: message.isUser 
                  ? 'var(--salt-accent-primary-background)' 
                  : 'var(--salt-container-secondary-background)',
                color: message.isUser 
                  ? 'var(--salt-accent-primary-foreground)' 
                  : 'var(--salt-content-primary-foreground)',
                fontSize: '14px',
                lineHeight: '1.5',
                whiteSpace: 'pre-wrap',
              }}>
                {message.text}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{
                padding: '12px 16px',
                borderRadius: '12px',
                backgroundColor: 'var(--salt-container-secondary-background)',
                color: 'var(--salt-content-secondary-foreground)',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--salt-content-secondary-foreground)',
                  animation: 'pulse 1.5s ease-in-out infinite',
                }}></div>
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--salt-content-secondary-foreground)',
                  animation: 'pulse 1.5s ease-in-out infinite 0.3s',
                }}></div>
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--salt-content-secondary-foreground)',
                  animation: 'pulse 1.5s ease-in-out infinite 0.6s',
                }}></div>
                Processing...
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--salt-separable-secondary-borderColor)',
          backgroundColor: 'var(--salt-container-secondary-background)',
          animation: 'slideUpFadeIn 0.5s ease-out 0.2s both'
        }}>
          <div style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-end',
          }}>
            <Input
              variant="secondary"
              multiline
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message here... (Press Enter to send, Shift+Enter for new line)"
              style={{
                flex: 1,
                resize: 'none',
              }}
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputText.trim() || isLoading}
              variant={inputText.trim() && !isLoading ? 'cta' : 'secondary'}
            >
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatTestDialog;