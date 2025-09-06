export interface AgentNodeData {
  id: string;
  type: 'llm' | 'sequential' | 'parallel' | 'loop' | 'conditional' | 'custom';
  name: string;
  description: string;
  instruction?: string;
  config: Record<string, any>;
  status?: 'idle' | 'running' | 'completed' | 'error';
}

export interface ModelNodeData {
  id: string;
  provider: 'openai' | 'anthropic' | 'local' | 'huggingface';
  name: string;
  version: string;
  config: Record<string, any>;
}

export interface ToolNodeData {
  id: string;
  category: 'search' | 'database' | 'code' | 'api' | 'file' | 'custom';
  name: string;
  description: string;
  parameters: Record<string, any>;
}

export type NodeData = AgentNodeData | ModelNodeData | ToolNodeData;

export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: NodeData;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  type?: string;
  animated?: boolean;
  style?: Record<string, any>;
}

export interface FlowState {
  nodes: FlowNode[];
  edges: FlowEdge[];
  selectedNodeId: string | null;
  draggedItem: {
    type: string;
    category: string;
    data: any;
  } | null;
  
  // Testing state
  isTestingAgent: string | null;
  isTestingFullSystem: boolean;
}

export interface ComponentItem {
  id: string;
  type: string;
  category: string;
  name: string;
  description: string;
  icon?: string;
  defaultConfig?: Record<string, any>;
}

export interface FlowTemplate {
  id: string;
  name: string;
  description: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  tags: string[];
}