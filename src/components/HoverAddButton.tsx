import React, { useState } from 'react';
import { useFlowStore } from '../store/flowStore';
import AgentSelectionDialog from './AgentSelectionDialog';

interface AddAgentButtonProps {
  onAddAgent: (agentType: string) => void;
  onConnectAgent: (targetNodeId: string) => void;
  currentNodeId: string;
  style?: React.CSSProperties;
}

const AddAgentButton: React.FC<AddAgentButtonProps> = ({ onAddAgent, onConnectAgent, currentNodeId, style = {} }) => {
  const [showDialog, setShowDialog] = useState(false);
  const { nodes } = useFlowStore();

  const buttonStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: '8px',
    right: '8px',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    backgroundColor: '#3b82f6',
    border: '2px solid white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
    color: 'white',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    transition: 'all 0.2s ease',
    zIndex: 1000,
    ...style,
  };

  return (
    <>
      <div
        style={buttonStyle}
        onClick={(e) => {
          e.stopPropagation();
          setShowDialog(true);
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#2563eb';
          e.currentTarget.style.transform = 'scale(1.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#3b82f6';
          e.currentTarget.style.transform = 'scale(1)';
        }}
        title="Add connected agent"
      >
        +
      </div>

      <AgentSelectionDialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
        onAddAgent={onAddAgent}
        onConnectAgent={onConnectAgent}
        currentNodeId={currentNodeId}
      />
    </>
  );
};

export default AddAgentButton;