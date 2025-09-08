import React, { useState } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card, Button, Input, FormField, FormFieldLabel, StackLayout, FlexLayout, H3, Text } from '@salt-ds/core';
import { SparkleSolidIcon, WorkflowIcon, ChevronDownIcon, ChevronUpIcon, PlayIcon, ExpandIcon, AddIcon, DeleteIcon } from '@salt-ds/icons';
import { AgentNodeData } from '../../types/flow';
import { useFlowStore } from '../../store/flowStore';
import AgentSelectionDialog from '../AgentSelectionDialog';
import FullscreenInstructionDialog from '../FullscreenInstructionDialog';

// CSS animation keyframes
const animationStyles = `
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
if (typeof document !== 'undefined' && !document.getElementById('agent-node-animations')) {
  const style = document.createElement('style');
  style.id = 'agent-node-animations';
  style.textContent = animationStyles;
  document.head.appendChild(style);
}

const AgentNode: React.FC<NodeProps<AgentNodeData>> = ({ data, selected, id, positionAbsolute, width, height }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showAgentDialog, setShowAgentDialog] = useState(false);
  const [formData, setFormData] = useState<AgentNodeData>(data);
  const [dialogState, setDialogState] = useState<{
    open: boolean;
    field: string;
    title: string;
    description: string;
    currentValue: string;
    fieldLabel: string;
  }>({
    open: false,
    field: '',
    title: '',
    description: '',
    currentValue: '',
    fieldLabel: ''
  });
  const { updateNode, startAgentTest, isTestingAgent, addNode, addEdge: addStoreEdge, nodes, edges, getRootAgentId, removeNode } = useFlowStore();

  // Sync form data when node data changes
  React.useEffect(() => {
    setFormData(prevFormData => ({
      ...prevFormData,
      ...data
    }));
  }, [data]);

  // Check if this is the root agent (first agent added to canvas)
  const isRootAgent = React.useMemo(() => {
    const rootAgentId = getRootAgentId();
    return rootAgentId === id;
  }, [id, getRootAgentId]);

  // Get connected models and tools
  const getConnectedNodes = React.useMemo(() => {
    const connectedModels: string[] = [];
    const connectedTools: string[] = [];

    // Find edges targeting this node
    const incomingEdges = edges.filter(edge => edge.target === id);

    incomingEdges.forEach(edge => {
      const sourceNode = nodes.find(node => node.id === edge.source);
      if (sourceNode) {
        if (edge.targetHandle === 'model-input' && sourceNode.type === 'model') {
          connectedModels.push(sourceNode.data.name || 'Unnamed Model');
        } else if (edge.targetHandle === 'tools-input' && sourceNode.type === 'tool') {
          connectedTools.push(sourceNode.data.name || 'Unnamed Tool');
        }
      }
    });

    return { models: connectedModels, tools: connectedTools };
  }, [edges, nodes, id]);

  const handleInputChange = (key: string, value: any) => {
    const newData = { ...formData, [key]: value };
    setFormData(newData);
    // Use setTimeout to ensure the state update is processed
    setTimeout(() => {
      updateNode(id, newData);
    }, 0);
  };

  const handleConfigChange = (key: string, value: any) => {
    const newData = {
      ...formData,
      config: { ...formData.config, [key]: value },
    };
    setFormData(newData);
    // Use setTimeout to ensure the state update is processed
    setTimeout(() => {
      updateNode(id, newData);
    }, 0);
  };

  const openInstructionDialog = (field: string, fieldLabel: string) => {
    console.log('openInstructionDialog called with field:', field, 'fieldLabel:', fieldLabel);

    let currentValue = '';
    let title = '';
    let description = '';

    if (field === 'description') {
      currentValue = formData.description || '';
      title = 'Agent Description';
      description = 'Provide a detailed description of the agent\'s purpose, capabilities, and role in your workflow.';
    } else if (field === 'instruction') {
      currentValue = formData.instruction || '';
      title = 'Agent Instructions';
      description = 'Define the system prompt, specific instructions, and behavioral guidelines for this agent.';
    } else if (field === 'outputKey') {
      currentValue = formData.config?.outputKey || '';
      title = 'Output Key Configuration';
      description = 'Specify the key name for the agent\'s output data and how it should be structured.';
    } else if (field === 'structOp') {
      currentValue = formData.config?.structOp || '';
      title = 'Structure Operation';
      description = 'Define the data structure operation mode and formatting requirements for this agent.';
    } else if (field === 'globalInstruction') {
      currentValue = formData.config?.globalInstruction || '';
      title = 'Global Instructions';
      description = 'Set global context, rules, and instructions that apply to all agent interactions.';
    }

    const newDialogState = {
      open: true,
      field,
      title,
      description,
      currentValue,
      fieldLabel
    };

    console.log('Setting dialog state:', newDialogState);
    setDialogState(newDialogState);
  };

  const handleDialogSave = (value: string) => {
    const { field } = dialogState;

    if (field === 'description' || field === 'instruction') {
      handleInputChange(field, value);
    } else {
      handleConfigChange(field, value);
    }

    setDialogState(prev => ({ ...prev, open: false }));
  };

  const handleDialogClose = () => {
    setDialogState(prev => ({ ...prev, open: false }));
  };

  const handleDeleteAgent = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Remove the agent node and all its connected edges
    removeNode(id);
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
    console.error('AgentNode: No data provided');
    return <div>Error: No data</div>;
  }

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

  const getTypeIcon = () => {
    if (!data.type) return <WorkflowIcon size={1} style={{ color: '#3b82f6' }} />;
    switch (data.type) {
      case 'llm':
        return <SparkleSolidIcon size={1} style={{ color: '#3b82f6' }} />;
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

  return (
    <StackLayout style={{
      width: isExpanded ? '300px' : '266px',
      position: 'relative',
      transition: 'width 0.3s ease-in-out'
    }} align="center">
      <Card
        accent={isExpanded ? 'top' : 'left'}
        hoverable
        className={`agent-node ${selected ? 'selected' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          border: selected
            ? (isRootAgent ? '0.5px solid #10b981' : '0.5px solid #3b82f6')
            : (isRootAgent
              ? '0.5px solid #10b981'
              : '0.5px solid var(--salt-separable-secondary-borderColor)'),
          borderRadius: '3px',
          transition: 'all 0.3s ease-in-out',
          width: '100%',
          zIndex: 1,
          overflow: 'visible',
          '--saltCard-accent-color': isRootAgent ? '#10b981' : '#3b82f6',
          '--salt-accent-primary-background': isRootAgent ? '#10b981' : '#3b82f6',
          '--salt-accent-primary-borderColor': isRootAgent ? '#10b981' : '#3b82f6',
          boxShadow: isRootAgent ? '0 0 0 1px rgba(16, 185, 129, 0.2)' : undefined,
          position: 'relative'
        } as React.CSSProperties}
      >
        {/* Multiple input handles for different connection types */}
        {formData.type === 'llm' && (
          <>
            <Handle
              type="target"
              position={Position.Left}
              id="model-input"
              style={{
                top: isExpanded ? '20%' : '75%',
                background: '#10b981',
                border: '2px solid white',
                width: '12px',
                height: '12px',
                zIndex: 20,
                transition: 'top 0.3s ease-in-out'
              }}
              title="Connect to Model"
            />
            <Handle
              type="target"
              position={Position.Left}
              id="tools-input"
              style={{
                top: isExpanded ? '85%' : '85%',
                background: '#f59e0b',
                border: '2px solid white',
                width: '12px',
                height: '12px',
                zIndex: 20,
                transition: 'top 0.3s ease-in-out'
              }}
              title="Connect to Tools"
            />
            {!isRootAgent && (
              <Handle
                type="target"
                position={Position.Top}
                id="agents-input"
                style={{
                  background: '#3b82f6',
                  border: '2px solid white',
                  width: '12px',
                  height: '12px',
                  zIndex: 20
                }}
                title="Connect to other Agents"
              />
            )}
          </>
        )}
        {formData.type !== 'llm' && !isRootAgent && (
          <Handle type="target" position={Position.Top} />
        )}

        <StackLayout gap={2} align="start" style={{ padding: '4px' }}>
          <FlexLayout justify="space-between" align="center" style={{ width: '100%', minHeight: '32px' }}>
            <FlexLayout align="center" gap={2} style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{getTypeIcon()}</div>
              <FlexLayout align="center" gap={1}>
                <H3 style={{ margin: 0, color: 'var(--salt-content-primary-foreground)', lineHeight: 1 }}>
                  {data.name || 'Unnamed Agent'}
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

          <Text style={{ textTransform: 'capitalize', color: 'var(--salt-content-secondary-foreground)' }}>
            {data.type || 'unknown'} Agent
          </Text>

          <Text style={{ color: 'var(--salt-content-primary-foreground)' }}>
            {data.description || 'No description available'}
          </Text>

          {/* Connection status for LLM agents - using same style as ModelNode */}
          {formData.type === 'llm' && (
            <div style={{ fontSize: '11px', color: '#6b7280' }}>
              <div>Model: {getConnectedNodes.models.length > 0 ? getConnectedNodes.models[0] :
                <span style={{ color: '#ef4444' }}>Not Connected</span>
              }</div>
              {!isExpanded && (
                <div>Tools: {getConnectedNodes.tools.length > 0 ? getConnectedNodes.tools.length :
                  <span style={{ color: '#ef4444' }}>None</span>
                }</div>
              )}
            </div>
          )}

          {data.status === 'running' && (
            <Text style={{ fontSize: '10px', color: 'var(--salt-status-info-foreground)' }}>
              Processing...
            </Text>
          )}
        </StackLayout>

        {isExpanded && (
          <div style={{
            marginTop: '4px',
            paddingTop: '4px',
            borderTop: '1px solid var(--salt-separable-secondary-borderColor)',
            fontSize: '11px',
            padding: '4px',
            paddingBottom: '40px', // Add bottom padding to prevent overlap with hover buttons
            animation: 'fadeInSlideDown 0.3s ease-in-out',
            transformOrigin: 'top'
          }}>
            <div style={{ display: 'grid', gap: '8px' }}>
              {/* Name */}
              <FormField>
                <FormFieldLabel>Name</FormFieldLabel>
                <Input
                  variant="secondary"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter agent name (e.g., Customer Support Agent)"
                  style={{
                    fontSize: '10px'
                  }}
                />
              </FormField>

              {/* Description */}
              <FormField>
                <FormFieldLabel>Description</FormFieldLabel>
                <Input
                  variant="secondary"
                  value={formData.description || ''}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Brief description of the agent's purpose and capabilities"
                  endAdornment={
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('Description expand icon clicked');
                        openInstructionDialog('description', 'Description');
                      }}
                      style={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2px',
                        borderRadius: '2px',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-actionable-secondary-background-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <ExpandIcon size={1} />
                    </div>
                  }
                  style={{
                    fontSize: '10px'
                  }}
                />
              </FormField>

              {/* Instruction */}
              <FormField>
                <FormFieldLabel>Instruction</FormFieldLabel>
                <Input
                  variant="secondary"
                  value={formData.instruction || ''}
                  onChange={(e) => handleInputChange('instruction', e.target.value)}
                  placeholder="System prompt or specific instructions for the agent"
                  endAdornment={
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('Instruction expand icon clicked');
                        openInstructionDialog('instruction', 'Instruction');
                      }}
                      style={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2px',
                        borderRadius: '2px',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-actionable-secondary-background-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <ExpandIcon size={1} />
                    </div>
                  }
                  style={{
                    fontSize: '10px'
                  }}
                />
              </FormField>

              {/* Agent Config Section */}
              <Text style={{ marginTop: '8px', marginBottom: '4px', fontWeight: 'var(--salt-text-fontWeight-strong)', color: 'var(--salt-content-primary-foreground)' }}>
                Agent Config
              </Text>

              {/* Output key */}
              <FormField>
                <FormFieldLabel>Output key</FormFieldLabel>
                <Input
                  variant="secondary"
                  value={formData.config?.outputKey || ''}
                  onChange={(e) => handleConfigChange('outputKey', e.target.value)}
                  placeholder="Key for output data (e.g., response, result, answer)"
                  endAdornment={
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('Output Key expand icon clicked');
                        openInstructionDialog('outputKey', 'Output Key');
                      }}
                      style={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2px',
                        borderRadius: '2px',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-actionable-secondary-background-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <ExpandIcon size={1} />
                    </div>
                  }
                  style={{
                    fontSize: '10px'
                  }}
                />
              </FormField>

              {/* Struct op */}
              <FormField>
                <FormFieldLabel>Struct op</FormFieldLabel>
                <Input
                  variant="secondary"
                  value={formData.config?.structOp || ''}
                  onChange={(e) => handleConfigChange('structOp', e.target.value)}
                  placeholder="Structure operation mode (e.g., json, xml, plain)"
                  endAdornment={
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('Struct Op expand icon clicked');
                        openInstructionDialog('structOp', 'Struct Op');
                      }}
                      style={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2px',
                        borderRadius: '2px',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-actionable-secondary-background-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <ExpandIcon size={1} />
                    </div>
                  }
                  style={{
                    fontSize: '10px'
                  }}
                />
              </FormField>

              {/* Global instruction */}
              <FormField>
                <FormFieldLabel>Global instruction</FormFieldLabel>
                <Input
                  variant="secondary"
                  value={formData.config?.globalInstruction || ''}
                  onChange={(e) => handleConfigChange('globalInstruction', e.target.value)}
                  placeholder="Global context or instructions applied to all interactions"
                  endAdornment={
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('Global Instruction expand icon clicked');
                        openInstructionDialog('globalInstruction', 'Global Instruction');
                      }}
                      style={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2px',
                        borderRadius: '2px',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-actionable-secondary-background-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <ExpandIcon size={1} />
                    </div>
                  }
                  style={{
                    fontSize: '10px'
                  }}
                />
              </FormField>
            </div>

            {/* Show only connected tools */}
            {getConnectedNodes.tools.length > 0 && (
              <>
                <Text style={{ marginTop: '12px', marginBottom: '4px', fontWeight: 'var(--salt-text-fontWeight-strong)', color: 'var(--salt-content-primary-foreground)' }}>Connected Tools:</Text>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px',
                  marginTop: '2px'
                }}>
                  {getConnectedNodes.tools.map((toolName, index) => (
                    <span key={index} style={{
                      fontSize: '9px',
                      backgroundColor: '#f59e0b',
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: '8px',
                      fontWeight: '500'
                    }}>
                      {toolName}
                    </span>
                  ))}
                </div>
              </>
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

      {/* Fullscreen Instruction Dialog */}
      <FullscreenInstructionDialog
        open={dialogState.open}
        onClose={handleDialogClose}
        onSave={handleDialogSave}
        title={dialogState.title}
        description={dialogState.description}
        agentName={formData.name || 'Unnamed Agent'}
        agentType={formData.type || 'agent'}
        currentValue={dialogState.currentValue}
        fieldLabel={dialogState.fieldLabel}
      />
    </StackLayout>
  );
};

export default React.memo(AgentNode);