import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { persist } from "zustand/middleware";
import type {
  FlowNode,
  FlowEdge,
  FlowState,
  ComponentItem,
} from "../types/flow";

interface FlowActions {
  // Node management
  addNode: (node: FlowNode) => void;
  getRootAgentId: () => string | null;
  updateNode: (id: string, data: Partial<FlowNode["data"]>) => void;
  updateNodePosition: (id: string, position: { x: number; y: number }) => void;
  removeNode: (id: string) => void;
  setSelectedNode: (id: string | null) => void;

  // Edge management
  addEdge: (edge: FlowEdge) => void;
  removeEdge: (id: string) => void;
  cleanupDanglingEdges: () => void;

  // Drag and drop
  setDraggedItem: (item: FlowState["draggedItem"]) => void;

  // Flow management
  clearFlow: () => void;
  loadFlow: (nodes: FlowNode[], edges: FlowEdge[]) => void;
  exportFlow: () => { nodes: FlowNode[]; edges: FlowEdge[] };

  // Testing management
  startAgentTest: (agentId: string) => void;
  startFullSystemTest: () => void;
  stopTest: () => void;
}

type FlowStore = FlowState & FlowActions;

export const useFlowStore = create<FlowStore>()(
  persist(
    immer((set, get) => ({
      // Initial state
      nodes: [],
      edges: [],
      selectedNodeId: null,
      draggedItem: null,

      // Testing state
      isTestingAgent: null,
      isTestingFullSystem: false,

      // Actions
      addNode: (node) =>
        set((state) => {
          state.nodes.push(node);
        }),

      updateNode: (id, data) =>
        set((state) => {
          const nodeIndex = state.nodes.findIndex((n) => n.id === id);
          if (nodeIndex !== -1) {
            state.nodes[nodeIndex].data = {
              ...state.nodes[nodeIndex].data,
              ...data,
            };
          }
        }),

      updateNodePosition: (id, position) =>
        set((state) => {
          const nodeIndex = state.nodes.findIndex((n) => n.id === id);
          if (nodeIndex !== -1) {
            state.nodes[nodeIndex].position = position;
          }
        }),

      removeNode: (id) =>
        set((state) => {
          state.nodes = state.nodes.filter((n) => n.id !== id);
          state.edges = state.edges.filter(
            (e) => e.source !== id && e.target !== id
          );
          if (state.selectedNodeId === id) {
            state.selectedNodeId = null;
          }
        }),

      setSelectedNode: (id) =>
        set((state) => {
          state.selectedNodeId = id;
        }),

      addEdge: (edge) =>
        set((state) => {
          state.edges.push(edge);
        }),

      removeEdge: (id) =>
        set((state) => {
          state.edges = state.edges.filter((e) => e.id !== id);
        }),

      cleanupDanglingEdges: () =>
        set((state) => {
          const nodeIds = new Set(state.nodes.map((n) => n.id));
          const validEdges = state.edges.filter(
            (edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target)
          );
          const removedCount = state.edges.length - validEdges.length;
          if (removedCount > 0) {
            console.log(`🧹 Cleaned up ${removedCount} dangling edges`);
          }
          state.edges = validEdges;
        }),

      setDraggedItem: (item) =>
        set((state) => {
          state.draggedItem = item;
        }),

      clearFlow: () =>
        set((state) => {
          state.nodes = [];
          state.edges = [];
          state.selectedNodeId = null;
        }),

      loadFlow: (nodes, edges) =>
        set((state) => {
          state.nodes = nodes;
          state.edges = edges;
          state.selectedNodeId = null;
        }),

      exportFlow: () => {
        const { nodes, edges } = get();
        return { nodes, edges };
      },

      // Testing management
      startAgentTest: (agentId) =>
        set((state) => {
          state.isTestingAgent = agentId;
          state.isTestingFullSystem = false;
        }),

      startFullSystemTest: () =>
        set((state) => {
          state.isTestingAgent = null;
          state.isTestingFullSystem = true;
        }),

      stopTest: () =>
        set((state) => {
          state.isTestingAgent = null;
          state.isTestingFullSystem = false;
        }),

      getRootAgentId: () => {
        const { nodes } = get();
        // Find the first agent-type node (not model or tool)
        const agentNodes = nodes.filter(
          (node) => node.type === "agent" || node.type === "workflowAgent"
        );
        return agentNodes.length > 0 ? agentNodes[0].id : null;
      },
    })),
    {
      name: "agentic-flow-store",
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
      }),
    }
  )
);

// Component catalog data with realistic existing agents
export const componentCatalog: Record<string, ComponentItem[]> = {
  models: [
    {
      id: "gpt-4.1",
      type: "model",
      category: "models",
      name: "GPT-4.1",
      description: "Complex tasks, long docs, tool use",
      icon: "🧠",
      defaultConfig: {
        provider: "openai",
        version: "gpt-4.1",
        temperature: 0.7,
        maxTokens: 4000,
      },
    },
    {
      id: "gpt-4.1-mini",
      type: "model",
      category: "models",
      name: "GPT-4.1 mini",
      description: "Faster long docs & tool use",
      icon: "⚡️",
      defaultConfig: {
        provider: "openai",
        version: "gpt-4.1-mini",
        temperature: 0.7,
        maxTokens: 4000,
      },
    },
    {
      id: "claude-sonnet-4",
      type: "model",
      category: "models",
      name: "Claude Sonnet 4",
      description: "For coding and technical tasks",
      icon: "🎭",
      defaultConfig: {
        provider: "anthropic",
        version: "claude-sonnet-4",
        temperature: 0.7,
        maxTokens: 4000,
      },
    },
    {
      id: "gpt-40",
      type: "model",
      category: "models",
      name: "GPT-40",
      description: "Diverse daily tasks & tool use",
      icon: "�",
      defaultConfig: {
        provider: "openai",
        version: "gpt-40",
        temperature: 0.7,
        maxTokens: 4000,
      },
    },
    {
      id: "04-mini",
      type: "model",
      category: "models",
      name: "04-mini",
      description: "Reasoning with improved accuracy",
      icon: "🔎",
      defaultConfig: {
        provider: "openai",
        version: "04-mini",
        temperature: 0.7,
        maxTokens: 4000,
      },
    },
    {
      id: "gpt-4o-mini",
      type: "model",
      category: "models",
      name: "GPT-4o mini",
      description: "Faster daily tasks & tool use",
      icon: "⚡️",
      defaultConfig: {
        provider: "openai",
        version: "gpt-4o-mini",
        temperature: 0.7,
        maxTokens: 4000,
      },
    },
  ],
  tools: [
    {
      id: "web-search",
      type: "tool",
      category: "tools",
      name: "Web Search",
      description: "Search the web for information",
      icon: "🔍",
      defaultConfig: {
        engine: "google",
        maxResults: 10,
      },
    },
    {
      id: "database-query",
      type: "tool",
      category: "tools",
      name: "Database Query",
      description: "Query database for data",
      icon: "💾",
      defaultConfig: {
        connectionString: "",
        queryTimeout: 30,
      },
    },
    {
      id: "code-executor",
      type: "tool",
      category: "tools",
      name: "Code Executor",
      description: "Execute code in various languages",
      icon: "💻",
      defaultConfig: {
        language: "python",
        timeout: 60,
        sandbox: true,
      },
    },
    {
      id: "file-reader",
      type: "tool",
      category: "tools",
      name: "File Reader",
      description: "Read and process files",
      icon: "📄",
      defaultConfig: {
        allowedExtensions: [".txt", ".json", ".csv"],
        maxFileSize: "10MB",
      },
    },
  ],
  agents: [
    // LLM Agents
    {
      id: "existing-data-analyzer",
      type: "agent",
      category: "agents",
      name: "DataAnalyzer",
      description: "Analyzes datasets and generates insights",
      icon: "📊",
      defaultConfig: {
        model: "gpt-4",
        temperature: 0.3,
        maxTokens: 2000,
      },
    },
    {
      id: "existing-content-creator",
      type: "agent",
      category: "agents",
      name: "ContentCreator",
      description: "Creates engaging content and marketing copy",
      icon: "✍️",
      defaultConfig: {
        model: "gpt-4",
        temperature: 0.8,
        maxTokens: 1500,
      },
    },
    {
      id: "existing-code-reviewer",
      type: "agent",
      category: "agents",
      name: "CodeReviewer",
      description: "Reviews code for bugs and improvements",
      icon: "🔍",
      defaultConfig: {
        model: "gpt-4",
        temperature: 0.2,
        maxTokens: 3000,
      },
    },
    {
      id: "existing-query-processor",
      type: "agent",
      category: "agents",
      name: "QueryProcessor",
      description: "Processes user queries and searches",
      icon: "🔎",
      defaultConfig: {
        model: "gpt-4",
        temperature: 0.5,
        maxTokens: 1200,
      },
    },
    {
      id: "existing-document-parser",
      type: "agent",
      category: "agents",
      name: "DocumentParser",
      description: "Extracts and structures document content",
      icon: "📄",
      defaultConfig: {
        model: "gpt-4",
        temperature: 0.1,
        maxTokens: 4000,
      },
    },
    {
      id: "existing-chat-bot",
      type: "agent",
      category: "agents",
      name: "CustomerBot",
      description: "Handles customer service conversations",
      icon: "💬",
      defaultConfig: {
        model: "gpt-4",
        temperature: 0.7,
        maxTokens: 800,
      },
    },
    // Workflow Agents
    {
      id: "existing-task-processor",
      type: "workflowAgent",
      category: "agents",
      name: "TaskProcessor",
      description: "Processes tasks in sequential order",
      icon: "🔄",
      defaultConfig: {
        continueOnError: false,
        steps: ["validate", "process", "store"],
      },
    },
    {
      id: "existing-batch-processor",
      type: "workflowAgent",
      category: "agents",
      name: "BatchProcessor",
      description: "Handles multiple items concurrently",
      icon: "⚡",
      defaultConfig: {
        maxConcurrent: 5,
        batchSize: 10,
      },
    },
    {
      id: "existing-iterative-processor",
      type: "workflowAgent",
      category: "agents",
      name: "DataIterator",
      description: "Iterates through large datasets",
      icon: "🔁",
      defaultConfig: {
        maxIterations: 100,
        condition: "hasMore",
      },
    },
    {
      id: "existing-workflow-executor",
      type: "workflowAgent",
      category: "agents",
      name: "WorkflowExecutor",
      description: "Manages complex multi-step workflows",
      icon: "⚙️",
      defaultConfig: {
        continueOnError: true,
        retryAttempts: 3,
      },
    },
  ],
};
