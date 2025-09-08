import React, { useCallback, useMemo, createContext, useContext } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { useFlowStore } from '../store/flowStore';
import { FlowNode, FlowEdge } from '../types/flow';
import AgentNode from './FlowNodes/AgentNode';
import WorkflowAgentNode from './FlowNodes/WorkflowAgentNode';
import ModelNode from './FlowNodes/ModelNode';
import ToolNode from './FlowNodes/ToolNode';
import FlowToolbar from './FlowToolbar';
import ChatTestDialog from './ChatTestDialog';
import EmptyState from './EmptyState';
import { SparkleSolidIcon, WorkflowIcon, PlayIcon, SettingsIcon } from '@salt-ds/icons';

const nodeTypes = {
  agent: AgentNode,
  workflowAgent: WorkflowAgentNode,
  model: ModelNode,
  tool: ToolNode,
};

// Context for drag-to-create functionality
interface DragToCreateContext {
  startDragToCreate: (sourceNodeId: string) => void;
  updateDragToCreate: (position: { x: number; y: number }) => void;
  finishDragToCreate: (position: { x: number; y: number }) => void;
  cancelDragToCreate: () => void;
  isDragging: boolean;
}

const DragToCreateContext = createContext<DragToCreateContext | null>(null);

export const useDragToCreate = () => {
  const context = useContext(DragToCreateContext);
  if (!context) {
    throw new Error('useDragToCreate must be used within AgenticSystemFlowContent');
  }
  return context;
};

const AgenticSystemFlowContent: React.FC = () => {
  const reactFlowInstance = useReactFlow();
  const { screenToFlowPosition } = reactFlowInstance;
  const {
    nodes: storeNodes,
    edges: storeEdges,
    addNode,
    addEdge: addStoreEdge,
    removeEdge,
    removeNode,
    updateNode,
    updateNodePosition,
    setSelectedNode,
    selectedNodeId,
    draggedItem,
    setDraggedItem,
    cleanupDanglingEdges,
  } = useFlowStore();

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Sync with store - only update data/type changes, preserve positions from ReactFlow
  React.useEffect(() => {
    const reactFlowNodes = storeNodes.map((node, index) => {
      // Check if this is a new node (not in current ReactFlow nodes)
      const existingNode = nodes.find(n => n.id === node.id);

      return {
        id: node.id,
        type: node.type,
        position: existingNode?.position || node.position, // Preserve ReactFlow position if exists
        data: node.data,
        draggable: true,
        selectable: true,
      };
    });

    // Only update if node count changed or if we have new nodes
    const hasChanges = nodes.length !== storeNodes.length ||
      storeNodes.some(storeNode => !nodes.find(n => n.id === storeNode.id));

    if (hasChanges) {
      console.log('📊 Syncing store nodes to ReactFlow:', reactFlowNodes.length);
      setNodes(reactFlowNodes as Node[]);
    }
  }, [storeNodes, nodes, setNodes]);

  React.useEffect(() => {
    setEdges(storeEdges.map(edge => {
      // Check if this edge should be animated based on selection
      const shouldAnimate = selectedNodeId ? (
        edge.source === selectedNodeId ||
        edge.target === selectedNodeId ||
        // Also animate child connections if source is selected
        storeEdges.some(e => e.source === selectedNodeId && e.target === edge.source)
      ) : false;

      return {
        ...edge,
        animated: shouldAnimate,
        markerEnd: {
          type: 'arrowclosed',
          color: edge.style?.stroke || '#6b7280',
        },
        style: {
          ...edge.style,
          strokeWidth: shouldAnimate ? 3 : 2,
        },
      };
    }) as Edge[]);
  }, [storeEdges, selectedNodeId, setEdges]);

  // Cleanup dangling edges periodically and when nodes change
  React.useEffect(() => {
    cleanupDanglingEdges();
  }, [storeNodes, cleanupDanglingEdges]);

  // Handle ReactFlow changes and sync back to store
  const handleNodesChange = React.useCallback((changes: any[]) => {
    onNodesChange(changes);

    // Sync changes back to store
    changes.forEach((change: any) => {
      if (change.type === 'remove') {
        console.log('🗑️ Removing node from store:', change.id);
        removeNode(change.id);
      } else if (change.type === 'position' && change.position) {
        if (!change.dragging) {
          // Only update position in store when dragging stops to avoid too many updates
          console.log('📍 Updating node position in store:', change.id, change.position);
          updateNodePosition(change.id, change.position);
        }
      } else if (change.type === 'select') {
        // Handle node selection if needed
        console.log('🎯 Node selection changed:', change.id, change.selected);
      }
    });
  }, [onNodesChange, removeNode, updateNodePosition]);

  const handleEdgesChange = React.useCallback((changes: any[]) => {
    onEdgesChange(changes);

    // Sync edge removals back to store
    changes.forEach((change: any) => {
      if (change.type === 'remove') {
        console.log('🗑️ Removing edge from store:', change.id);
        removeEdge(change.id);
      }
    });
  }, [onEdgesChange, removeEdge]);

  // Connection validation function
  const validateConnection = (connection: Connection, nodes: FlowNode[], edges: FlowEdge[]) => {
    const sourceNode = nodes.find(n => n.id === connection.source);
    const targetNode = nodes.find(n => n.id === connection.target);

    if (!sourceNode || !targetNode) return false;

    // Prevent self-connections
    if (connection.source === connection.target) return false;

    // Special validation for LLM agents with specific handles
    if (targetNode.type === 'agent' && (targetNode.data as any).type === 'llm') {
      const targetHandle = connection.targetHandle;

      // Model input handle - only one model allowed
      if (targetHandle === 'model-input') {
        if (sourceNode.type !== 'model') {
          console.log('❌ Only models can connect to model input');
          return false;
        }

        // Check if there's already a model connected to this agent
        const existingModelConnection = edges.find(edge =>
          edge.target === connection.target &&
          edge.targetHandle === 'model-input'
        );

        if (existingModelConnection) {
          console.log('❌ LLM agent already has a model connected (max 1)');
          return false;
        }
        return true;
      }

      // Tools input handle - multiple tools allowed
      if (targetHandle === 'tools-input') {
        if (sourceNode.type !== 'tool') {
          console.log('❌ Only tools can connect to tools input');
          return false;
        }
        return true;
      }

      // Agents input handle - other agents
      if (targetHandle === 'agents-input') {
        if (sourceNode.type !== 'agent') {
          console.log('❌ Only agents can connect to agents input');
          return false;
        }
        return true;
      }

      // Default handle validation for non-LLM connections
      if (!targetHandle) {
        return true;
      }
    }

    // Legacy validation rules for non-LLM nodes
    if (sourceNode.type === 'model' && targetNode.type === 'model') {
      return false; // Models shouldn't connect to other models directly
    }

    if (sourceNode.type === 'tool' && targetNode.type === 'agent') {
      return true; // Tools can feed into agents
    }

    if (sourceNode.type === 'agent' && targetNode.type === 'tool') {
      return true; // Agents can use tools
    }

    if (sourceNode.type === 'model' && targetNode.type === 'agent') {
      return true; // Models can power agents
    }

    return true; // Allow other connections by default
  };

  const onConnect = useCallback(
    (params: Connection) => {
      // Validate connection
      if (!validateConnection(params, storeNodes, storeEdges)) {
        console.log('Connection not allowed between these node types');
        return;
      }

      // Mark that a connection was successfully made (access state via callback)
      setDragToCreateState(prev => {
        if (prev.isDragging) {
          return { ...prev, connectionMade: true };
        }
        return prev;
      });

      // Color-code edges based on connection type
      let edgeStyle = { stroke: '#6b7280', strokeWidth: 2 };
      if (params.targetHandle === 'model-input') {
        edgeStyle = { stroke: '#10b981', strokeWidth: 2 }; // Green for model connections
      } else if (params.targetHandle === 'tools-input') {
        edgeStyle = { stroke: '#f59e0b', strokeWidth: 2 }; // Orange for tool connections
      } else if (params.targetHandle === 'agents-input') {
        edgeStyle = { stroke: '#3b82f6', strokeWidth: 2 }; // Blue for agent connections
      }

      const newEdge: FlowEdge = {
        id: `${params.source}-${params.target}-${params.targetHandle || 'default'}`,
        source: params.source!,
        target: params.target!,
        sourceHandle: params.sourceHandle || null,
        targetHandle: params.targetHandle || null,
        animated: false, // Default to false, will be animated based on selection
        type: 'floating',
        style: edgeStyle,
      };

      addStoreEdge(newEdge);
      setEdges((eds) => addEdge({ ...params, ...newEdge }, eds));
    },
    [addStoreEdge, setEdges, storeNodes, storeEdges]
  );

  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  const [dragOverPosition, setDragOverPosition] = React.useState<{ x: number; y: number } | null>(null);

  // Drag-to-create state
  const [dragToCreateState, setDragToCreateState] = React.useState<{
    isDragging: boolean;
    sourceNodeId: string | null;
    currentPosition: { x: number; y: number } | null;
    screenPosition: { x: number; y: number } | null;
    showAgentPopup: boolean;
    connectionMade: boolean;
  }>({
    isDragging: false,
    sourceNodeId: null,
    currentPosition: null,
    screenPosition: null,
    showAgentPopup: false,
    connectionMade: false,
  });

  // Drag-to-create functionality
  const startDragToCreate = useCallback((sourceNodeId: string) => {
    setDragToCreateState({
      isDragging: true,
      sourceNodeId,
      currentPosition: null,
      screenPosition: null,
      showAgentPopup: false,
      connectionMade: false,
    });
  }, []);

  const updateDragToCreate = useCallback((position: { x: number; y: number }) => {
    setDragToCreateState(prev => ({
      ...prev,
      currentPosition: position,
    }));
  }, []);

  const finishDragToCreate = useCallback((flowPosition: { x: number; y: number }, screenPosition: { x: number; y: number }) => {
    if (!dragToCreateState.sourceNodeId) return;

    // Show agent selection popup at the mouse screen position
    setDragToCreateState(prev => ({
      ...prev,
      currentPosition: flowPosition,
      screenPosition: screenPosition,
      showAgentPopup: true,
      isDragging: false,
    }));
  }, [dragToCreateState.sourceNodeId]);

  const cancelDragToCreate = useCallback(() => {
    setDragToCreateState({
      isDragging: false,
      sourceNodeId: null,
      currentPosition: null,
      screenPosition: null,
      showAgentPopup: false,
      connectionMade: false,
    });
  }, []);

  // Handle connection start for drag-to-create
  const onConnectStart = useCallback((event: any, { nodeId, handleType }: any) => {
    if (handleType === 'source') {
      startDragToCreate(nodeId);
    }
  }, [startDragToCreate]);

  // Handle connection end for drag-to-create
  const onConnectEnd = useCallback((event: any) => {
    // Use a small delay to allow onConnect to set connectionMade flag
    setTimeout(() => {
      // Get current state and handle logic outside the setter
      const currentState = dragToCreateState;
      if (currentState.isDragging) {
        // Only show popup if no connection was made (dropped in empty space)
        if (!currentState.connectionMade) {
          try {
            const flowPosition = screenToFlowPosition({
              x: event.clientX,
              y: event.clientY,
            });
            // Store both screen and flow positions
            const screenPosition = { x: event.clientX, y: event.clientY };
            finishDragToCreate(flowPosition, screenPosition);
          } catch (error) {
            console.log('Error in drag-to-create position calculation:', error);
            cancelDragToCreate();
          }
        } else {
          // Connection was made to existing node, just cancel drag-to-create
          cancelDragToCreate();
        }
      }
    }, 10); // Small delay to ensure onConnect has run
  }, [dragToCreateState, screenToFlowPosition, finishDragToCreate, cancelDragToCreate]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = 'move';

    console.log('🖱️ DRAG OVER CANVAS', {
      x: event.clientX,
      y: event.clientY,
      draggedItem: draggedItem?.data?.name
    });

    // Show visual feedback during drag
    try {
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      setDragOverPosition(position);
    } catch (error) {
      console.log('❌ Error in screenToFlowPosition:', error);
      setDragOverPosition({ x: event.clientX, y: event.clientY });
    }
  }, [screenToFlowPosition, draggedItem]);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      console.log('🎯 DROP EVENT RECEIVED!', {
        clientX: event.clientX,
        clientY: event.clientY,
        target: event.target
      });

      event.preventDefault();
      event.stopPropagation();
      setDragOverPosition(null);

      // Try to get drag data from dataTransfer first, then from store
      let dragData = draggedItem;
      try {
        const transferData = event.dataTransfer.getData('application/reactflow');
        if (transferData) {
          dragData = JSON.parse(transferData);
          console.log('📦 Got drag data from dataTransfer:', dragData);
        } else {
          console.log('📦 No dataTransfer data, using store:', dragData);
        }
      } catch (error) {
        console.log('❌ Error parsing dataTransfer:', error);
        console.log('📦 Fallback to store data:', dragData);
      }

      if (!dragData) {
        console.log('❌ No drag data available - draggedItem:', draggedItem);
        return;
      }

      let position;
      try {
        position = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
        console.log('📍 Calculated position:', position);
      } catch (error) {
        console.log('❌ Error calculating position:', error);
        position = { x: 100, y: 100 }; // Fallback position
      }

      const nodeId = `${dragData.type}-${Date.now()}`;

      // Create proper data structure based on node type
      let nodeData;
      let nodeType = dragData.type;

      if (dragData.type === 'agent') {
        // Determine if this is LLM agent or workflow agent based on the component
        const isWorkflowAgent = ['sequential-agent', 'parallel-agent', 'loop-agent'].includes(dragData.data.id || '');

        if (isWorkflowAgent) {
          nodeType = 'workflowAgent';
          nodeData = {
            id: nodeId,
            type: dragData.data.id?.includes('sequential') ? 'sequential' :
              dragData.data.id?.includes('parallel') ? 'parallel' :
                dragData.data.id?.includes('loop') ? 'loop' : 'sequential',
            name: dragData.data.name,
            description: dragData.data.description,
            config: dragData.data.config || {},
            ...dragData.data,
          };
        } else {
          // LLM Agent
          nodeData = {
            id: nodeId,
            type: 'llm',
            name: dragData.data.name,
            description: dragData.data.description,
            config: dragData.data.config || {},
            ...dragData.data,
          };
        }
      } else if (dragData.type === 'model') {
        nodeData = {
          id: nodeId,
          provider: dragData.data.provider || 'openai',
          name: dragData.data.name,
          version: dragData.data.version || '1.0',
          config: dragData.data.config || {},
          ...dragData.data,
        };
      } else if (dragData.type === 'tool') {
        nodeData = {
          id: nodeId,
          category: dragData.data.category || 'custom',
          name: dragData.data.name,
          description: dragData.data.description,
          parameters: dragData.data.parameters || {},
          ...dragData.data,
        };
      } else {
        // Fallback
        nodeData = {
          id: nodeId,
          ...dragData.data,
        };
      }

      const newNode: FlowNode = {
        id: nodeId,
        type: nodeType,
        position,
        data: nodeData,
      };

      console.log('✨ Creating new node:', newNode);

      try {
        // Add to store first
        addNode(newNode);
        console.log('✅ Node added to store successfully');

        // Clear dragged item
        setDraggedItem(null);
        console.log('✅ Dragged item cleared');
      } catch (error) {
        console.log('❌ Error adding node:', error);
      }
    },
    [draggedItem, screenToFlowPosition, addNode, setDraggedItem]
  );

  const onDragLeave = useCallback((event: React.DragEvent) => {
    // Only clear position if leaving the main flow area
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setDragOverPosition(null);
    }
  }, []);

  // Generate unique agent names
  const generateUniqueAgentName = useCallback((agentType: string, nodes: any[]) => {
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
  }, []);

  const handleAddAgentFromEmpty = useCallback((agentType: string) => {
    const nodeId = `${agentType}-${Date.now()}`;
    const uniqueName = generateUniqueAgentName(agentType, storeNodes);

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

    const newNode: FlowNode = {
      id: nodeId,
      type: reactFlowNodeType,
      position: { x: 250, y: 200 }, // Center position
      data: nodeData,
    };

    addNode(newNode);
  }, [addNode, generateUniqueAgentName, storeNodes]);

  const handleDragToCreateAgent = useCallback((agentType: string) => {
    if (!dragToCreateState.sourceNodeId || !dragToCreateState.currentPosition) return;

    const nodeId = `${agentType}-${Date.now()}`;
    const uniqueName = generateUniqueAgentName(agentType, storeNodes);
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

    const newNode: FlowNode = {
      id: nodeId,
      type: reactFlowNodeType,
      position: dragToCreateState.currentPosition,
      data: nodeData,
    };

    // Create edge connecting source to new node's agents-input handle
    const newEdge: FlowEdge = {
      id: `${dragToCreateState.sourceNodeId}-${nodeId}`,
      source: dragToCreateState.sourceNodeId,
      target: nodeId,
      targetHandle: 'agents-input',
      type: 'floating',
      animated: false,
      style: { stroke: '#3b82f6', strokeWidth: 2 }, // Blue for agent connections
    };

    // Add both node and edge
    addNode(newNode);
    addStoreEdge(newEdge);

    // Clear drag-to-create state
    cancelDragToCreate();
  }, [dragToCreateState, addNode, addStoreEdge, cancelDragToCreate]);

  const minimapNodeColor = useCallback((node: Node) => {
    switch (node.type) {
      case 'agent':
        return '#3b82f6';
      case 'model':
        return '#10b981';
      case 'tool':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  }, []);

  // Context value for drag-to-create
  const dragToCreateContextValue = useMemo(() => ({
    startDragToCreate,
    updateDragToCreate,
    finishDragToCreate,
    cancelDragToCreate,
    isDragging: dragToCreateState.isDragging,
  }), [startDragToCreate, updateDragToCreate, finishDragToCreate, cancelDragToCreate, dragToCreateState.isDragging]);

  return (
    <DragToCreateContext.Provider value={dragToCreateContextValue}>
      <div className="agentic-flow-container" style={{ height: '100vh', width: '100%' }}>
        <div className="flow-main" style={{ height: '100%', width: '100%' }}>
          <FlowToolbar />

          <div
            style={{ width: '100%', height: '100%' }}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodesChange={handleNodesChange}
              onEdgesChange={handleEdgesChange}
              onConnect={onConnect}
              onConnectStart={onConnectStart}
              onConnectEnd={onConnectEnd}
              onNodeClick={onNodeClick}
              fitView
              attributionPosition="bottom-left"
              deleteKeyCode={['Backspace', 'Delete']}
            >
              <Background variant={BackgroundVariant.Dots} />
              <Controls />
              <MiniMap nodeColor={minimapNodeColor} />

              {/* Visual feedback for drag over */}
              {/* {dragOverPosition && draggedItem && (
                // <div
                //   style={{
                //     position: 'absolute',
                //     left: dragOverPosition.x,
                //     top: dragOverPosition.y,
                //     width: 120,
                //     height: 60,
                //     border: '3px dashed #3b82f6',
                //     borderRadius: '12px',
                //     backgroundColor: 'rgba(59, 130, 246, 0.15)',
                //     display: 'flex',
                //     alignItems: 'center',
                //     justifyContent: 'center',
                //     fontSize: '11px',
                //     color: '#3b82f6',
                //     fontWeight: 'bold',
                //     pointerEvents: 'none',
                //     zIndex: 1000,
                //     animation: 'pulse 1s infinite',
                //     boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                //   }}
                // >
                //   <div style={{ textAlign: 'center' }}>
                //     <div>📦</div>
                //     <div>Drop {draggedItem.data?.name}</div>
                //   </div>
                // </div>
              )} */}

              {/* Empty State */}
              {storeNodes.length === 0 && (
                <EmptyState onAddAgent={handleAddAgentFromEmpty} />
              )}
            </ReactFlow>
          </div>
        </div>

        {/* Chat Test Dialog */}
        <ChatTestDialog />

        {/* Agent Selection Popup for Drag-to-Create */}
        {dragToCreateState.showAgentPopup && dragToCreateState.screenPosition && (
          <div
            style={{
              position: 'fixed',
              left: dragToCreateState.screenPosition.x - 80,
              top: dragToCreateState.screenPosition.y - 100,
              zIndex: 2000,
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              padding: '8px',
              minWidth: '160px',
            }}
          >
            <div style={{
              fontSize: '10px',
              color: '#6b7280',
              marginBottom: '6px',
              fontWeight: '500',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Select Agent Type
            </div>

            {[
              { id: 'llm', name: 'LLM Agent', icon: <SparkleSolidIcon size={1} style={{ color: '#3b82f6' }} /> },
              { id: 'sequential', name: 'Sequential', icon: <WorkflowIcon size={1} style={{ color: '#3b82f6' }} /> },
              { id: 'parallel', name: 'Parallel', icon: <PlayIcon size={1} style={{ color: '#3b82f6' }} /> },
              { id: 'loop', name: 'Loop', icon: <SettingsIcon size={1} style={{ color: '#3b82f6' }} /> },
            ].map((agent) => (
              <button
                key={agent.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleDragToCreateAgent(agent.id);
                }}
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  border: 'none',
                  borderRadius: '4px',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  transition: 'background-color 0.2s ease',
                  marginBottom: '2px',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span>{agent.icon}</span>
                <span style={{ color: '#374151' }}>{agent.name}</span>
              </button>
            ))}

            <button
              onClick={cancelDragToCreate}
              style={{
                width: '100%',
                padding: '6px 8px',
                border: '1px solid #e5e7eb',
                borderRadius: '4px',
                backgroundColor: 'white',
                cursor: 'pointer',
                fontSize: '11px',
                color: '#6b7280',
                marginTop: '4px',
              }}
            >
              Cancel
            </button>
          </div>
        )}

        {/* Overlay to catch clicks when popup is open */}
        {dragToCreateState.showAgentPopup && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1999,
            }}
            onClick={cancelDragToCreate}
          />
        )}

      </div>
    </DragToCreateContext.Provider>
  );
};

const AgenticSystemFlow: React.FC = () => {
  return (
    <ReactFlowProvider>
      <AgenticSystemFlowContent />
    </ReactFlowProvider>
  );
};

export default AgenticSystemFlow;