# Agentic System Flow Builder

A sophisticated drag-and-drop interface for building agentic systems using React 18, TypeScript, ReactFlow, Zustand, and Salt Design System.

## Features

### 🎯 **Drag-and-Drop Interface**
- **Categorized Component Library**: Browse agents, models, and tools in organized categories
- **Visual Drag Feedback**: Real-time visual feedback during component dragging
- **Smart Drop Zones**: Intelligent positioning and visual cues for dropping components

### 🤖 **Component Types**
- **Agents**: LLM, Sequential, Parallel, Loop, and Conditional agents
- **Models**: OpenAI GPT-4, Anthropic Claude, Local Llama, and Hugging Face models
- **Tools**: Web Search, Database Query, Code Executor, and File Reader

### ⚙️ **Node Configuration**
- **Form-Based Configuration**: Intuitive property panels for each node type
- **Real-Time Validation**: Dynamic validation of node configurations
- **Type-Specific Settings**: Customized configuration options based on node type

### 🔗 **Connection Management**
- **Visual Connection Feedback**: Highlight valid connection targets during dragging
- **Connection Validation**: Smart validation rules to prevent invalid connections
- **Animated Connections**: Visual flow indicators with smooth animations

### 💾 **Persistence & Export**
- **Auto-Save**: Automatic saving to localStorage with versioning
- **Import/Export**: Save and load flow configurations as JSON files
- **Flow Statistics**: Real-time node and connection counts

## Tech Stack

- **React 18** - Modern React with concurrent features
- **TypeScript** - Type-safe development
- **ReactFlow** - Flow diagram visualization
- **Zustand** - State management with Immer for immutable updates
- **Salt Design System** - Enterprise-grade UI components
- **Vite** - Fast development build tool

## Getting Started

### Prerequisites
- Node.js 16+ (recommended: 18+)
- npm or yarn

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Start development server**:
```bash
npm run dev
```

3. **Build for production**:
```bash
npm run build
```

## Usage

### Creating a Flow

1. **Browse Components**: Use the left sidebar to explore available agents, models, and tools
2. **Search**: Use the search bar to quickly find specific components
3. **Drag & Drop**: Drag components from the sidebar onto the canvas
4. **Configure Nodes**: Click on any node to open the configuration panel
5. **Connect Nodes**: Drag from connection handles to create relationships
6. **Save/Load**: Use the toolbar to save your flow or load existing ones

### Node Types

#### Agents
- **LLM Agent**: Basic language model agent with temperature and token controls
- **Sequential Agent**: Executes tasks in sequential order
- **Parallel Agent**: Runs multiple tasks concurrently
- **Loop Agent**: Repeats tasks based on conditions

#### Models
- **GPT-4**: OpenAI's GPT-4 with configurable parameters
- **Claude 3**: Anthropic's Claude model with temperature controls
- **Llama 2**: Local Llama model for privacy-focused deployments

#### Tools
- **Web Search**: Search the web with configurable search engines
- **Database Query**: Execute database queries with timeout controls
- **Code Executor**: Run code in sandboxed environments
- **File Reader**: Process files with type and size restrictions

### Connection Rules

The system enforces intelligent connection validation:
- **Models → Agents**: Models can power agents
- **Agents → Tools**: Agents can utilize tools
- **Tools → Agents**: Tool outputs can feed into agents
- **Model → Model**: Direct model connections are prevented

## Project Structure

```
src/
├── components/           # React components
│   ├── FlowNodes/       # Custom node components
│   ├── AgenticSystemFlow.tsx  # Main flow component
│   ├── SidebarPanel.tsx      # Component catalog
│   ├── NodeDetailsPanel.tsx  # Node configuration
│   └── FlowToolbar.tsx       # Toolbar with actions
├── store/               # Zustand state management
│   └── flowStore.ts    # Main flow store with actions
├── types/              # TypeScript type definitions
│   └── flow.ts         # Flow-related types
├── App.tsx             # Main application component
└── main.jsx            # Application entry point
```
