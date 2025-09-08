import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogActions, Button, MultilineInput, SplitLayout } from '@salt-ds/core';
import { CloseIcon, ProgressClosedIcon, SendIcon } from '@salt-ds/icons';
import { useFlowStore } from '../store/flowStore';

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
  const timeoutRef = useRef<number | null>(null);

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

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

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
      return `🧪 Testing: ${agentName}`;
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
    timeoutRef.current = window.setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getSimulatedResponse(userMessage.text),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
      setIsLoading(false);
      timeoutRef.current = null;
    }, 1000 + Math.random() * 2000); // 1-3 second delay
  };

  const handleStopProcessing = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
      setIsLoading(false);

      // Add a message indicating the process was stopped
      const stopMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: '⏹️ **Processing Stopped**\n\nThe response generation was cancelled by the user.',
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, stopMessage]);
    }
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
      if (!isLoading) {
        handleSendMessage();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog
      open={!!isOpen}
      disableDismiss
      onOpenChange={(value) => !value && stopTest()}
      size="large"
      aria-labelledby="chat-test-dialog"
    >
      <SplitLayout
        align="center"
        style={{ paddingRight: "16px" }}
        startItem={
          <DialogHeader
            header={getTestingIndicator()}
            preheader="Test Environment"
          />
        }
        endItem={
          <Button
            appearance="transparent"
            onClick={stopTest}
            aria-label="Close dialog"
          >
            <CloseIcon />
          </Button>
        }
      />

      <DialogContent
        style={{
          height: "600px",
          // border: "var(--salt-borderStyle-solid) var(--salt-separable-tertiary-borderColor) var(--salt-size-fixed-100)",
          padding: "var(--salt-spacing-100)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Messages Area */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            scrollBehavior: "smooth",
            minHeight: "0",
            marginBottom: "var(--salt-spacing-100)",
          }}
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className="chat-message"
              style={{
                display: "flex",
                justifyContent: message.isUser ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  maxWidth: "75%",
                  padding: "12px 16px",
                  borderRadius: "18px",
                  backgroundColor: message.isUser
                    ? "rgba(59, 130, 246, 0.08)" // Very light blue for user
                    : "rgba(0, 0, 0, 0.04)", // Very light gray for bot
                  color: "var(--salt-content-primary-foreground)",
                  fontSize: "14px",
                  lineHeight: "1.6",
                  whiteSpace: "pre-wrap",
                  border: "none",
                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
                  wordBreak: "break-word",
                }}
              >
                {message.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div
              className="chat-loading-indicator"
              style={{ display: "flex", justifyContent: "flex-start" }}
            >
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: "18px",
                  backgroundColor: "rgba(0, 0, 0, 0.04)",
                  color: "var(--salt-content-secondary-foreground)",
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  border: "none",
                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
                }}
              >
                <div
                  style={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    backgroundColor: "var(--salt-content-secondary-foreground)",
                    animation:
                      "pulse 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                  }}
                ></div>
                <div
                  style={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    backgroundColor: "var(--salt-content-secondary-foreground)",
                    animation:
                      "pulse 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite 0.4s",
                  }}
                ></div>
                <div
                  style={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    backgroundColor: "var(--salt-content-secondary-foreground)",
                    animation:
                      "pulse 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite 0.8s",
                  }}
                ></div>
                Processing...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </DialogContent>

      <DialogActions>
        <div
          style={{
            display: "flex",
            gap: "var(--salt-spacing-100)",
            alignItems: "flex-end",
            width: "100%",
          }}
        >
          <MultilineInput
            rows={2}
            variant="secondary"
            value={inputText}
            onChange={(e) =>
              setInputText((e.target as HTMLTextAreaElement).value)
            }
            onKeyDown={handleKeyPress}
            placeholder="Type your message here... (Press Enter to send, Shift+Enter for new line)"
            style={{
              flex: 1,
              padding: "4px", // Space for send button
              resize: "none",
            }}
            disabled={false} // Always allow typing
            endAdornment={
              <Button
                onClick={isLoading ? handleStopProcessing : handleSendMessage}
                style={{
                  position: "absolute",
                  height: "24px",
                  width: "24px",
                  right: "8px",
                  bottom: "8px",
                }}
                disabled={!isLoading && !inputText.trim()}
                sentiment={
                  isLoading
                    ? "neutral"
                    : inputText.trim()
                      ? "accented"
                      : "neutral"
                }
                aria-label={isLoading ? "Stop processing" : "Send message"}
              >
                {isLoading ? <ProgressClosedIcon /> : <SendIcon />}
              </Button>
            }
          />
        </div>
      </DialogActions>
    </Dialog>
  );
};

export default ChatTestDialog;