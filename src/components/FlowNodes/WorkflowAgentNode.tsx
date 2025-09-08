import React, { useState } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card, Button, Input, FormField, StackLayout, FlexLayout, H3, Text } from '@salt-ds/core';
import { WorkflowIcon, ChevronDownIcon, ChevronUpIcon, PlayIcon, AddIcon, DeleteIcon } from '@salt-ds/icons';
import { AgentNodeData } from '../../types/flow';
import { useFlowStore } from '../../store/flowStore';
import AgentSelectionDialog from '../AgentSelectionDialog';

// CSS animation keyframes for workflow agent
const workflowAnimationStyles = `
  @keyframes fadeInSlideDown {
    0% {
      opacity: 0;
      transform: translateY(-10px) scaleY(0.8);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scaleY(1);
    }
  }
`;

// Inject styles into document head
if (typeof document !== 'undefined' && !document.getElementById('workflow-agent-animations')) {
  const style = document.createElement('style');
  style.id = 'workflow-agent-animations';
  style.textContent = workflowAnimationStyles;
  document.head.appendChild(style);
}

const WorkflowAgentNode: React.FC<NodeProps<AgentNodeData>> = ({ data, selected, id, positionAbsolute, width, height }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showAgentDialog, setShowAgentDialog] = useState(false);
  const [formData, setFormData] = useState<AgentNodeData>(data);
  const { updateNode, startAgentTest, isTestingAgent, addNode, addEdge: addStoreEdge, nodes, getRootAgentId, removeNode } = useFlowStore();

  // Sync form data when node data changes
  React.useEffect(() => {
    setFormData(data);
  }, [data]);

  // Check if this is the root agent (first agent added to canvas)
  const isRootAgent = React.useMemo(() => {
    const rootAgentId = getRootAgentId();
    return rootAgentId === id;
  }, [id, getRootAgentId]);

  const handleInputChange = (key: string, value: any) => {
    const newData = { ...formData, [key]: value };
    setFormData(newData);
    updateNode(id, newData);
  };

  const handleDeleteAgent = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Remove the agent node and all its connected edges
    removeNode(id);
  };

  const handleConfigChange = (key: string, value: any) => {
    const newData = {
      ...formData,
      config: { ...formData.config, [key]: value },
    };
    setFormData(newData);
    updateNode(id, newData);
  };

  const handleConnectAgent = (targetNodeId: string) => {
    // Create an edge connecting this node to the existing target node's agents-input handle
    const newEdge = {
      id: `${id}-${targetNodeId}`,
      source: id,
      target: targetNodeId,
      targetHandle: 'agents-input',
      type: 'floating',
      animated: false,
      style: { stroke: '#3b82f6', strokeWidth: 2 }, // Blue for agent connections
    };

    addStoreEdge(newEdge);
  };

  // Generate unique agent names
  const generateUniqueAgentName = (agentType: string, nodes: any[]) => {
    const agentNames = {
      llm: ['DataAnalyzer', 'ContentCreator', 'CodeReviewer', 'QueryProcessor', 'DocumentParser', 'ChatBot', 'Translator', 'Summarizer'],
      sequential: ['TaskProcessor', 'WorkflowExecutor', 'PipelineHandler', 'StepRunner', 'ChainProcessor'],
      parallel: ['MultiTasker', 'BatchProcessor', 'ConcurrentHandler', 'ParallelRunner', 'LoadBalancer'],
      loop: ['IterativeProcessor', 'RecursiveHandler', 'LoopExecutor', 'CycleRunner', 'RepeatProcessor']
    };

    const typeNames = agentNames[agentType as keyof typeof agentNames] || ['Agent'];
    const existingNames = nodes.map(n => n.data.name);

    for (const baseName of typeNames) {
      if (!existingNames.includes(baseName)) {
        return baseName;
      }

      // Try with numbers
      for (let i = 2; i <= 10; i++) {
        const numberedName = `${baseName}${i}`;
        if (!existingNames.includes(numberedName)) {
          return numberedName;
        }
      }
    }

    // Fallback with timestamp
    return `${typeNames[0]}${Date.now().toString().slice(-4)}`;
  };

  const handleAddConnectedAgent = (agentType: string) => {
    const nodeId = `${agentType}-${Date.now()}`;
    const uniqueName = generateUniqueAgentName(agentType, nodes);

    let nodeData;
    let reactFlowNodeType;

    if (agentType === 'llm') {
      reactFlowNodeType = 'agent';
      nodeData = {
        id: nodeId,
        type: 'llm',
        name: uniqueName,
        description: 'AI-powered language model agent',
        config: {
          temperature: 0.7,
          maxTokens: 1000,
          systemPrompt: ''
        },
      };
    } else {
      reactFlowNodeType = 'workflowAgent';
      nodeData = {
        id: nodeId,
        type: agentType,
        name: uniqueName,
        description: `${agentType.charAt(0).toUpperCase() + agentType.slice(1)} execution workflow`,
        config: agentType === 'parallel' ? { maxConcurrent: 3 } :
          agentType === 'loop' ? { maxIterations: 10, condition: '' } :
            agentType === 'sequential' ? { continueOnError: false } : {},
      };
    }

    // Position the new node exactly below the current one
    // Calculate position: parent.x + 15px, parent.y + parent.height + 10px
    const newX = (positionAbsolute?.x || 0) + 15;
    const newY = (positionAbsolute?.y || 0) + (height || 200) + 10;

    const newNode = {
      id: nodeId,
      type: reactFlowNodeType,
      position: { x: newX, y: newY },
      data: nodeData,
    };

    // Create an edge connecting this node to the new one's agents-input handle
    const newEdge = {
      id: `${id}-${nodeId}`,
      source: id,
      target: nodeId,
      targetHandle: 'agents-input',
      type: 'floating',
      animated: false,
      style: { stroke: '#3b82f6', strokeWidth: 2 }, // Blue for agent connections
    };

    // Add both node and edge
    addNode(newNode);
    addStoreEdge(newEdge);
  };

  // Safety check
  if (!data) {
    console.error('WorkflowAgentNode: No data provided');
    return <div>Error: No data</div>;
  }

  const getTypeIcon = () => {
    if (!data.type) return <WorkflowIcon size={1} style={{ color: '#3b82f6' }} />;
    switch (data.type) {
      case 'sequential':
        return <WorkflowIcon size={1} style={{ color: '#3b82f6' }} />;
      case 'parallel':
        return <WorkflowIcon size={1} style={{ color: '#3b82f6' }} />;
      case 'loop':
        return <WorkflowIcon size={1} style={{ color: '#3b82f6' }} />;
      case 'conditional':
        return <WorkflowIcon size={1} style={{ color: '#3b82f6' }} />;
      default:
        return <WorkflowIcon size={1} style={{ color: '#3b82f6' }} />;
    }
  };

  const getStatusColor = () => {
    switch (data.status) {
      case 'running':
        return '#3b82f6';
      case 'completed':
        return '#10b981';
      case 'error':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getTypeColor = () => {
    if (!data.type) return '#6b7280';
    switch (data.type) {
      case 'sequential':
        return '#8b5cf6';
      case 'parallel':
        return '#f59e0b';
      case 'loop':
        return '#06b6d4';
      case 'conditional':
        return '#84cc16';
      default:
        return '#6b7280';
    }
  };

  return (
    <StackLayout style={{
      width: isExpanded ? '300px' : '266px',
      position: 'relative',
      transition: 'width 0.3s ease-in-out'
    }} align="center">
      {/* Input handle positioned outside the card for better drag detection - only for non-root agents */}
      {!isRootAgent && (
        <Handle
          type="target"
          position={Position.Top}
          id="agents-input"
          style={{
            position: 'absolute',
            top: '-6px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 20,
            background: '#3b82f6',
            border: '2px solid white',
            width: '12px',
            height: '12px'
          }}
          title="Connect from other Agents"
        />
      )}

      <Card
        accent={isExpanded ? 'top' : 'left'}
        hoverable
        className={`workflow-agent-node ${selected ? 'selected' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          border: selected
            ? '2px solid var(--salt-accent-primary-borderColor)'
            : isRootAgent
              ? '2px solid #10b981'
              : '1px solid var(--salt-separable-secondary-borderColor)',
          borderRadius: '3px',
          transition: 'all 0.3s ease-in-out',
          position: 'relative',
          width: '100%',
          zIndex: 1,
          overflow: 'visible',
          '--salt-accent-primary-background': isRootAgent ? '#10b981' : '#3b82f6',
          '--salt-accent-primary-borderColor': isRootAgent ? '#10b981' : '#3b82f6',
          boxShadow: isRootAgent ? '0 0 0 1px rgba(16, 185, 129, 0.2)' : undefined
        } as React.CSSProperties}
      >

        <StackLayout gap={2} align="start" style={{ padding: '4px' }}>
          <FlexLayout justify="space-between" align="center" style={{ width: '100%', minHeight: '36px' }}>
            <FlexLayout align="center" gap={2} style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{getTypeIcon()}</div>
              <StackLayout gap={0} align="start" style={{ justifyContent: 'center' }}>
                <Text style={{
                  fontWeight: 'var(--salt-text-fontWeight-strong)',
                  fontSize: '11px',
                  color: 'var(--salt-accent-primary-foreground)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  lineHeight: 1.1
                }}>
                  {data.type || 'UNKNOWN'} WORKFLOW
                </Text>
                <FlexLayout align="center" gap={1}>
                  <H3 style={{ margin: 0, color: 'var(--salt-content-primary-foreground)', lineHeight: 1.1 }}>
                    {data.name || 'Unnamed Workflow'}
                  </H3>
                  {isRootAgent && (
                    <span style={{
                      fontSize: '9px',
                      fontWeight: 'bold',
                      color: '#10b981',
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      padding: '2px 6px',
                      borderRadius: '8px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      ROOT
                    </span>
                  )}
                </FlexLayout>
              </StackLayout>
            </FlexLayout>
            <FlexLayout gap={2}>
              <Button
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(!isExpanded);
                }}
                style={{ fontSize: '12px', minWidth: '24px', padding: '4px' }}
              >
                {isExpanded ? <ChevronUpIcon size={0.75} /> : <ChevronDownIcon size={0.75} />}
              </Button>

              <Button
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  startAgentTest(id);
                }}
                style={{
                  fontSize: '12px',
                  minWidth: '24px',
                  padding: '4px',
                  color: isTestingAgent === id ? 'var(--salt-status-success-foreground)' : undefined
                }}
              >
                <PlayIcon size={0.75} />
              </Button>
            </FlexLayout>
          </FlexLayout>

          <Text style={{ color: 'var(--salt-content-primary-foreground)' }}>
            {data.description || 'No description available'}
          </Text>

          {data.status === 'running' && (
            <Text style={{ fontSize: '10px', color: 'var(--salt-status-info-foreground)' }}>
              Processing...
            </Text>
          )}
        </StackLayout>

        <p style={{ fontSize: '12px', color: '#374151', margin: 0 }}>{data.description}</p>

        {/* Workflow execution indicator */}
        <div style={{
          marginTop: '8px',
          fontSize: '10px',
          color: '#6b7280',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <div style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: getTypeColor()
          }}></div>
          <span>{data.type ? (data.type.charAt(0).toUpperCase() + data.type.slice(1)) : 'Unknown'} execution pattern</span>
        </div>

        {data.status === 'running' && (
          <div style={{ marginTop: '8px', fontSize: '10px', color: '#3b82f6' }}>
            Executing workflow...
          </div>
        )}

        {isExpanded && (
          <div style={{
            marginTop: '12px',
            paddingTop: '12px',
            borderTop: '1px solid #e5e7eb',
            fontSize: '11px',
            paddingBottom: '40px', // Add bottom padding to prevent overlap with hover buttons
            animation: 'fadeInSlideDown 0.3s ease-in-out',
            transformOrigin: 'top'
          }}>
            <div style={{ marginBottom: '4px' }}>
              <Text style={{ marginBottom: '4px', fontWeight: 'var(--salt-text-fontWeight-strong)', color: 'var(--salt-content-primary-foreground)' }}>Basic Info:</Text>
              <div style={{ display: 'grid', gap: '4px' }}>
                <FormField label="Name">
                  <Input
                    value={formData.name || ''}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    style={{
                      fontSize: '10px',
                      backgroundColor: 'var(--salt-container-primary-background)',
                      color: 'var(--salt-content-primary-foreground)'
                    }}
                  />
                </FormField>
                <FormField label="Description">
                  <Input
                    multiline
                    rows={3}
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    style={{
                      fontSize: '10px',
                      backgroundColor: 'var(--salt-container-primary-background)',
                      color: 'var(--salt-content-primary-foreground)'
                    }}
                  />
                </FormField>
                <div>
                  <label style={{ display: 'block', marginBottom: '2px', fontSize: '9px', fontWeight: '500' }}>Workflow Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleInputChange('type', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '4px 6px',
                      border: '1px solid #d1d5db',
                      borderRadius: '3px',
                      fontSize: '10px',
                    }}
                  >
                    <option value="sequential">Sequential</option>
                    <option value="parallel">Parallel</option>
                    <option value="loop">Loop</option>
                    <option value="conditional">Conditional</option>
                  </select>
                </div>
              </div>
            </div>

            <Text style={{ marginBottom: '4px', fontWeight: 'var(--salt-text-fontWeight-strong)', color: 'var(--salt-content-primary-foreground)' }}>Workflow Configuration:</Text>

            {formData.type === 'parallel' && (
              <FormField label="Max Concurrent">
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={formData.config?.maxConcurrent || 3}
                  onChange={(e) => handleConfigChange('maxConcurrent', parseInt(e.target.value))}
                  style={{
                    fontSize: '10px',
                    backgroundColor: 'var(--salt-container-primary-background)',
                    color: 'var(--salt-content-primary-foreground)'
                  }}
                />
              </FormField>
            )}

            {formData.type === 'loop' && (
              <div style={{ display: 'grid', gap: '6px' }}>
                <FormField label="Max Iterations">
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={formData.config?.maxIterations || 10}
                    onChange={(e) => handleConfigChange('maxIterations', parseInt(e.target.value))}
                    style={{
                      fontSize: '10px',
                      backgroundColor: 'var(--salt-container-primary-background)',
                      color: 'var(--salt-content-primary-foreground)'
                    }}
                  />
                </FormField>
                <FormField label="Loop Condition">
                  <Input
                    value={formData.config?.condition || ''}
                    onChange={(e) => handleConfigChange('condition', e.target.value)}
                    placeholder="e.g., count < 5"
                    style={{
                      fontSize: '10px',
                      backgroundColor: 'var(--salt-container-primary-background)',
                      color: 'var(--salt-content-primary-foreground)'
                    }}
                  />
                </FormField>
              </div>
            )}

            {formData.type === 'conditional' && (
              <FormField label="Condition Expression">
                <Input
                  value={formData.config?.condition || ''}
                  onChange={(e) => handleConfigChange('condition', e.target.value)}
                  placeholder="e.g., input.length > 10"
                  style={{
                    fontSize: '10px',
                    backgroundColor: 'var(--salt-container-primary-background)',
                    color: 'var(--salt-content-primary-foreground)'
                  }}
                />
              </FormField>
            )}

            {formData.type === 'sequential' && (
              <div>
                <label style={{ display: 'block', marginBottom: '2px', fontSize: '9px', fontWeight: '500' }}>Continue on Error</label>
                <select
                  value={formData.config?.continueOnError ? 'true' : 'false'}
                  onChange={(e) => handleConfigChange('continueOnError', e.target.value === 'true')}
                  style={{
                    width: '100%',
                    padding: '4px 6px',
                    border: '1px solid #d1d5db',
                    borderRadius: '3px',
                    fontSize: '10px',
                  }}
                >
                  <option value="false">Stop on Error</option>
                  <option value="true">Continue on Error</option>
                </select>
              </div>
            )}
          </div>
        )}

        {/* Hover-only bottom action buttons */}
        {isHovered && (
          <div style={{
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            display: 'flex',
            gap: '4px',
            animation: 'fadeInSlideDown 0.2s ease-in-out',
            zIndex: 10
          }}>
            <Button
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                setShowAgentDialog(true);
              }}
              style={{
                fontSize: '12px',
                minWidth: '24px',
                padding: '4px',
                backgroundColor: 'var(--salt-actionable-secondary-background)',
                borderRadius: '50%'
              }}
              title="Add Connected Agent"
            >
              <AddIcon size={0.75} />
            </Button>

            <Button
              variant="secondary"
              onClick={handleDeleteAgent}
              style={{
                fontSize: '12px',
                minWidth: '24px',
                padding: '4px',
                color: 'var(--salt-status-error-foreground)',
                backgroundColor: 'var(--salt-actionable-secondary-background)',
                borderRadius: '50%'
              }}
              title="Delete Agent"
            >
              <DeleteIcon size={0.75} />
            </Button>
          </div>
        )}

      </Card>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          position: 'absolute',
          bottom: '-6px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
          background: '#3b82f6',
          border: '2px solid white',
          width: '12px',
          height: '12px'
        }}
        title="Drag to connect to other agents"
      />

      {/* Agent Selection Dialog */}
      <AgentSelectionDialog
        open={showAgentDialog}
        onClose={() => setShowAgentDialog(false)}
        onAddAgent={(agentType) => {
          handleAddConnectedAgent(agentType);
          setShowAgentDialog(false);
        }}
        onConnectAgent={(targetNodeId) => {
          handleConnectAgent(targetNodeId);
          setShowAgentDialog(false);
        }}
        currentNodeId={id}
      />
    </StackLayout>
  );
};

export default WorkflowAgentNode;