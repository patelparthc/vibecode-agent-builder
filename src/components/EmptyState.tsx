import React, { useState } from 'react';
import { useFlowStore } from '../store/flowStore';
import AgentSelectionDialog from './AgentSelectionDialog';

interface EmptyStateProps {
  onAddAgent: (agentType: string) => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({ onAddAgent }) => {
  const [showDialog, setShowDialog] = useState(false);

  return (
    <div style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      textAlign: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        marginBottom: '24px',
      }}>
        <h2 style={{ 
          fontSize: '24px', 
          color: '#374151', 
          margin: '0 0 8px 0',
          fontWeight: '600'
        }}>
          Start Building Your Agentic System
        </h2>
        <p style={{ 
          fontSize: '16px', 
          color: '#6b7280', 
          margin: 0,
          maxWidth: '400px'
        }}>
          Add your first agent to begin creating intelligent workflows
        </p>
      </div>

      <div style={{ position: 'relative', display: 'inline-block' }}>
        <button
          onClick={() => setShowDialog(true)}
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '60px',
            border: '3px dashed #3b82f6',
            backgroundColor: 'white',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '48px',
            color: '#3b82f6',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#f0f9ff';
            e.currentTarget.style.borderColor = '#2563eb';
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'white';
            e.currentTarget.style.borderColor = '#3b82f6';
            e.currentTarget.style.transform = 'scale(1)';
          }}
          title="Add Agent"
        >
          +
        </button>

        <div style={{
          marginTop: '16px',
          fontSize: '14px',
          color: '#3b82f6',
          fontWeight: '500'
        }}>
          Add Agent
        </div>

        
        <AgentSelectionDialog
          open={showDialog}
          onClose={() => setShowDialog(false)}
          onAddAgent={(agentType) => {
            onAddAgent(agentType);
            setShowDialog(false);
          }}
          onConnectAgent={() => {}} // Not used in empty state
          currentNodeId="" // Not used in empty state
        />
      </div>
    </div>
  );
};

export default EmptyState;