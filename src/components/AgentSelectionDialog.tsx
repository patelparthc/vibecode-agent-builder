import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogActions, Button, Input, FormField, Card } from '@salt-ds/core';
import { SearchIcon, SparkleSolidIcon, WorkflowIcon, PlayIcon, SettingsIcon } from '@salt-ds/icons';
import { useFlowStore } from '../store/flowStore';

interface AgentSelectionDialogProps {
  open: boolean;
  onClose: () => void;
  onAddAgent: (agentType: string) => void;
  onConnectAgent: (targetNodeId: string) => void;
  currentNodeId: string;
}

const AgentSelectionDialog: React.FC<AgentSelectionDialogProps> = ({
  open,
  onClose,
  onAddAgent,
  onConnectAgent,
  currentNodeId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { nodes } = useFlowStore();

  // Reset search when dialog opens
  useEffect(() => {
    if (open) {
      setSearchTerm('');
    }
  }, [open]);

  const agentTypes = [
    { 
      id: 'llm', 
      name: 'LLM Agent', 
      icon: <SparkleSolidIcon size={1.5} style={{ color: '#3b82f6' }} />, 
      description: 'Large Language Model agent for text processing' 
    },
    { 
      id: 'sequential', 
      name: 'Sequential Workflow', 
      icon: <WorkflowIcon size={1.5} style={{ color: '#3b82f6' }} />, 
      description: 'Execute agents in sequence' 
    },
    { 
      id: 'parallel', 
      name: 'Parallel Workflow', 
      icon: <PlayIcon size={1.5} style={{ color: '#3b82f6' }} />, 
      description: 'Execute agents in parallel' 
    },
    { 
      id: 'loop', 
      name: 'Loop Workflow', 
      icon: <SettingsIcon size={1.5} style={{ color: '#3b82f6' }} />, 
      description: 'Execute agents in a loop' 
    },
  ];

  // Get existing agents that can be connected (exclude current node)
  const existingAgents = nodes.filter(node => node.id !== currentNodeId);

  // Filter agent types based on search
  const filteredAgentTypes = agentTypes.filter(agent =>
    agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter existing agents based on search
  const filteredExistingAgents = existingAgents.filter(agent =>
    agent.data.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.data.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAgentSelect = (agentType: string) => {
    onAddAgent(agentType);
    onClose();
  };

  const handleConnectAgent = (targetNodeId: string) => {
    onConnectAgent(targetNodeId);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent style={{ width: '700px', maxWidth: '90vw', maxHeight: '80vh', overflow: 'hidden' }}>
        <DialogHeader header="Add Agent" />
        
        <div style={{ padding: 'var(--salt-spacing-300)', overflow: 'auto', maxHeight: '70vh' }}>
          {/* Search Input */}
          <FormField label="Search agents">
            <Input
              variant="secondary"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search for agents..."
              startAdornment={<SearchIcon />}
            />
          </FormField>

          {/* Create New Agents Section */}
          <div style={{ marginTop: 'var(--salt-spacing-300)' }}>
            <h3 style={{ 
              marginBottom: 'var(--salt-spacing-200)', 
              fontSize: 'var(--salt-text-h4-fontSize)', 
              fontWeight: 'var(--salt-text-fontWeight-strong)',
              color: 'var(--salt-content-primary-foreground)'
            }}>
              Create New Agent
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--salt-spacing-150)' }}>
              {filteredAgentTypes.map((agent) => (
                <Card
                  key={agent.id}
                  style={{ cursor: 'pointer', width: '100%' }}
                  onClick={() => handleAgentSelect(agent.id)}
                >
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 'var(--salt-spacing-150)',
                    padding: 'var(--salt-spacing-200)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>{agent.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        fontWeight: 'var(--salt-text-fontWeight-strong)', 
                        fontSize: 'var(--salt-text-fontSize)',
                        color: 'var(--salt-content-primary-foreground)'
                      }}>
                        {agent.name}
                      </div>
                      <div style={{ 
                        fontSize: 'var(--salt-text-fontSize-small)', 
                        color: 'var(--salt-content-secondary-foreground)', 
                        marginTop: 'var(--salt-spacing-50)' 
                      }}>
                        {agent.description}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Connect to Existing Agents Section - Only show agent types */}
          {existingAgents.filter(agent => agent.type === 'agent' || agent.type === 'workflowAgent').length > 0 && (
            <div style={{ marginTop: 'var(--salt-spacing-400)' }}>
              <h3 style={{ 
                marginBottom: 'var(--salt-spacing-200)', 
                fontSize: 'var(--salt-text-h4-fontSize)', 
                fontWeight: 'var(--salt-text-fontWeight-strong)',
                color: 'var(--salt-content-primary-foreground)'
              }}>
                Connect to Existing Agent
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--salt-spacing-150)' }}>
                {filteredExistingAgents.filter(agent => agent.type === 'agent' || agent.type === 'workflowAgent').map((agent) => (
                  <Card
                    key={agent.id}
                    style={{ cursor: 'pointer', width: '100%' }}
                    onClick={() => handleConnectAgent(agent.id)}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 'var(--salt-spacing-150)',
                      padding: 'var(--salt-spacing-200)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        {agent.type === 'agent' ? 
                          <SparkleSolidIcon size={1.5} style={{ color: '#3b82f6' }} /> : 
                          <WorkflowIcon size={1.5} style={{ color: '#3b82f6' }} />
                        }
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          fontWeight: 'var(--salt-text-fontWeight-strong)', 
                          fontSize: 'var(--salt-text-fontSize)',
                          color: 'var(--salt-content-primary-foreground)'
                        }}>
                          {agent.data.name || 'Unnamed Agent'}
                        </div>
                        <div style={{ 
                          fontSize: 'var(--salt-text-fontSize-small)', 
                          color: 'var(--salt-content-secondary-foreground)', 
                          marginTop: 'var(--salt-spacing-50)' 
                        }}>
                          {agent.data.description || 'No description'}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {filteredAgentTypes.length === 0 && filteredExistingAgents.filter(agent => agent.type === 'agent' || agent.type === 'workflowAgent').length === 0 && searchTerm && (
            <div style={{ 
              textAlign: 'center', 
              padding: 'var(--salt-spacing-400)', 
              color: 'var(--salt-content-secondary-foreground)' 
            }}>
              No agents found matching "{searchTerm}"
            </div>
          )}
        </div>

        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
};

export default AgentSelectionDialog;