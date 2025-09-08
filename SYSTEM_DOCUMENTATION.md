# Agentic System Flow Builder - Comprehensive Documentation

## 🎯 Project Overview

**Name**: Agentic System Flow Builder  
**Purpose**: A visual, drag-and-drop interface for building and configuring AI agent workflows  
**Tech Stack**: React 18 + TypeScript + Vite + ReactFlow + Zustand + Salt Design System  
**Port**: 3000 (forwarded from cloud sandbox)  

## 🏗️ Core Architecture

### Technology Stack
- **Frontend**: React 19.1.1, TypeScript
- **Build Tool**: Vite 7.1.2
- **Flow Library**: ReactFlow 11.11.4 (node-based visual editor)
- **State Management**: Zustand 5.0.1 with Immer & Persist middleware
- **UI Framework**: Salt Design System (@salt-ds/core, @salt-ds/icons, @salt-ds/theme)
- **Drag & Drop**: react-dnd 16.0.1 with HTML5 backend
- **Layout**: react-resizable-panels 2.1.9

### Project Structure
```
src/
├── components/           # All React components
│   ├── FlowNodes/       # Node type implementations
│   ├── Dialogs/         # Modal components  
│   └── UI/              # Reusable UI components
├── store/               # Zustand state management
├── types/               # TypeScript type definitions
└── utils/               # Utility functions
```

## 📊 Data Architecture

### Core Types (`src/types/flow.ts`)

#### Node Types
1. **AgentNodeData** - AI agents (LLM, Sequential, Parallel, Loop, Conditional)
2. **ModelNodeData** - AI models (OpenAI, Anthropic, Local, HuggingFace)
3. **ToolNodeData** - Tools (Search, Database, Code, API, File, Custom)

#### Key Interfaces
```typescript
interface AgentNodeData {
  id: string;
  type: 'llm' | 'sequential' | 'parallel' | 'loop' | 'conditional' | 'custom';
  name: string;
  description: string;
  instruction?: string;    // Added for detailed instructions
  config: Record<string, any>;
  status?: 'idle' | 'running' | 'completed' | 'error';
}

interface FlowState {
  nodes: FlowNode[];
  edges: FlowEdge[];
  selectedNodeId: string | null;
  draggedItem: any;
  isTestingAgent: string | null;
  isTestingFullSystem: boolean;
}
```

### State Management (`src/store/flowStore.ts`)

**Pattern**: Zustand + Immer + Persist  
**Key Actions**:
- `addNode()`, `updateNode()`, `removeNode()`
- `addEdge()`, `removeEdge()`, `cleanupDanglingEdges()`
- `getRootAgentId()` - Special logic for first agent
- `startAgentTest()`, `startFullSystemTest()`

## 🎨 Component Hierarchy

### Main Flow (`src/components/AgenticSystemFlow.tsx`)
```
AgenticSystemFlow (ReactFlowProvider)
├── AgenticSystemFlowContent (useReactFlow)
│   ├── ReactFlow
│   │   ├── Background
│   │   ├── Controls  
│   │   ├── MiniMap
│   │   └── Node Components
│   ├── FlowToolbar
│   ├── EmptyState (when no nodes)
│   └── ChatTestDialog
└── Context: DragToCreateContext
```

### Node Components (`src/components/FlowNodes/`)

#### 1. AgentNode.tsx - LLM Agents
**Features**:
- **Icon**: SparkleSolidIcon (updated from UserIcon)
- **Hover State**: Bottom action buttons (Add, Delete) appear on hover
- **Root Agent Logic**: First agent has no top handle, green border, "ROOT" badge
- **Form Fields**: Name, Description, Instruction, Output Key, Struct Op, Global Instruction
- **Expand Icons**: Click to open FullscreenInstructionDialog for detailed editing
- **Handles**: Multiple connection points (top: agents, left: model/tools, bottom: source)

**Key Implementation**:
```typescript
const [isHovered, setIsHovered] = useState(false);
const [showAgentDialog, setShowAgentDialog] = useState(false);
const [dialogState, setDialogState] = useState({...});

// Root agent detection
const isRootAgent = useMemo(() => {
  const rootAgentId = getRootAgentId();
  return rootAgentId === id;
}, [id, getRootAgentId]);

// Hover buttons (bottom-right)
{isHovered && (
  <div style={{ position: 'absolute', bottom: '8px', right: '8px' }}>
    <Button onClick={() => setShowAgentDialog(true)}>
      <AddIcon />
    </Button>
    <Button onClick={handleDeleteAgent}>
      <DeleteIcon />
    </Button>
  </div>
)}
```

#### 2. WorkflowAgentNode.tsx - Workflow Agents
**Same pattern as AgentNode** but for Sequential, Parallel, Loop, Conditional agents
- Uses WorkflowIcon instead of SparkleSolidIcon
- Same hover state and root agent logic
- Different form fields based on workflow type

#### 3. ModelNode.tsx - AI Models
**Features**:
- Providers: OpenAI, Anthropic, Local, HuggingFace
- Model selection dropdowns
- Configuration parameters
- Green accent color (#10b981)

#### 4. ToolNode.tsx - Tools & APIs
**Features**:
- Categories: Search, Database, Code, API, File, Custom
- Category-specific colors and icons
- Parameter configuration
- **Fixed**: File category changed from red (#ef4444) to orange (#f59e0b)

### Dialog Components

#### 1. FullscreenInstructionDialog.tsx
**Purpose**: Edit detailed field content that doesn't fit in single-line inputs  
**Design**: Matches Salt Design System large dialog pattern
```typescript
// Usage pattern
<Dialog size="large">
  <SplitLayout
    startItem={<DialogHeader header={agentName} preheader={`Edit ${fieldLabel}`} />}
    endItem={<Badge>{agentType}</Badge>}
  />
  <DialogContent>
    <MultilineInput rows={15} />
  </DialogContent>
  <DialogActions>
    <Button appearance="bordered">Cancel</Button>
    <Button sentiment="accented">Save Changes</Button>
  </DialogActions>
</Dialog>
```

#### 2. AgentSelectionDialog.tsx
**Purpose**: Choose agent type when adding new agents  
**Icons**: All use SparkleSolidIcon for LLM agents, WorkflowIcon for workflow types

#### 3. ChatTestDialog.tsx  
**Purpose**: Test individual agents or full system
**Features**: Simulated conversations, animated responses

### UI Components

#### SidebarPanel.tsx
**Purpose**: Component library with drag-and-drop items  
**Categories**: Agents (SparkleSolidIcon), Models (DatabaseIcon), Tools (SettingsIcon)
**Pattern**: Accordion with search functionality

#### EmptyState.tsx
**Purpose**: Initial state when canvas is empty
**Integration**: Uses AgentSelectionDialog for first agent creation

## 🎯 Key Features & Implementation Patterns

### 1. Root Agent System
**Logic**: First agent added to canvas becomes "root agent"
**Implementation**: `getRootAgentId()` in store
**Visual**: Green border, "ROOT" badge, no top handle
**Location**: `src/store/flowStore.ts:127-133`, `src/components/FlowNodes/AgentNode.tsx:44-48`

### 2. Hover-based Action Buttons
**Pattern**: Icons appear at bottom-right on card hover
**Animation**: `fadeInSlideDown 0.2s ease-in-out`
**Actions**: Add connected agent, Delete agent
**Implementation**: 
```typescript
// State
const [isHovered, setIsHovered] = useState(false);

// Card events
<Card onMouseEnter={() => setIsHovered(true)} 
      onMouseLeave={() => setIsHovered(false)}>

// Hover buttons
{isHovered && (
  <div style={{ position: 'absolute', bottom: '8px', right: '8px' }}>
    // Action buttons
  </div>
)}
```

### 3. Expandable Form Fields
**Pattern**: Single-line inputs with expand icons for detailed editing
**Components**: Uses FullscreenInstructionDialog
**Fields**: Description, Instruction, Output Key, Struct Op, Global Instruction
```typescript
endAdornment={
  <div onClick={() => openInstructionDialog(field, label)}>
    <ExpandIcon />
  </div>
}
```

### 4. Handle System (Connection Points)
**Agent Handles**:
- Top: `agents-input` (except root agent)
- Left: `model-input` (green), `tools-input` (orange) 
- Bottom: source handle (blue)

**Dynamic Positioning**:
```typescript
style={{ 
  top: isExpanded ? '25%' : '68%',  // Model handle
  top: isExpanded ? '95%' : '78%'   // Tools handle
}}
```

### 5. Form Synchronization
**Pattern**: Two-way sync between local state and global store
```typescript
// Sync from store
useEffect(() => {
  setFormData(prevFormData => ({
    ...prevFormData,
    ...data
  }));
}, [data]);

// Update store
const handleInputChange = (key: string, value: any) => {
  const newData = { ...formData, [key]: value };
  setFormData(newData);
  setTimeout(() => {
    updateNode(id, newData);
  }, 0);
};
```

### 6. Icon System
**Primary Icons**:
- **Agents**: SparkleSolidIcon (changed from UserIcon)
- **Models**: DatabaseIcon
- **Tools**: SettingsIcon
- **Workflow**: WorkflowIcon
- **Actions**: AddIcon, DeleteIcon, PlayIcon, ExpandIcon

**Locations Updated**:
- `src/components/FlowNodes/AgentNode.tsx:304`
- `src/components/AgentSelectionDialog.tsx:35,172`
- `src/components/SidebarPanel.tsx:62`
- `src/components/AgenticSystemFlow.tsx:806`
- `src/components/NodeDetailsPanel.tsx:79`

### 7. Animation System
**Keyframes**: Defined per component, injected into document head
```css
@keyframes fadeInSlideDown {
  0% { opacity: 0; transform: translateY(-10px) scaleY(0.8); }
  100% { opacity: 1; transform: translateY(0) scaleY(1); }
}
```
**Usage**: Expandable sections, hover buttons, dialogs

### 8. Color System
**Agent Types**:
- LLM Agents: Blue (#3b82f6)
- Models: Green (#10b981) 
- Tools: Orange (#f59e0b) - Fixed from red
- Root Agent: Green border (#10b981)
- Error: Red (#ef4444)

## 🔧 Configuration & Customization

### Environment Setup
- **Development**: `npm run dev` (port 3000)
- **Build**: `npm run build`
- **Preview**: `npm run preview`

### Key Configuration Files
- `vite.config.js`: Build configuration
- `package.json`: Dependencies and scripts
- `CLAUDE.md`: Development instructions
- `STACK.md`: Technology stack details

### Salt Design System Integration
**Theme**: Imported in main.jsx
**Components**: FormField, FormFieldLabel, Button, Dialog, Card, Input, MultilineInput
**Icons**: Comprehensive icon library with consistent sizing (size={0.75} for buttons)

## 🚀 Development Patterns

### Adding New Node Types
1. **Define type** in `src/types/flow.ts`
2. **Create component** in `src/components/FlowNodes/`
3. **Register** in `AgenticSystemFlow.tsx` nodeTypes
4. **Add to catalog** in `SidebarPanel.tsx`

### Adding New Features
1. **State**: Add to FlowState and FlowActions
2. **Actions**: Implement in store with Immer
3. **UI**: Follow Salt Design System patterns
4. **Icons**: Use Salt icons, update consistently

### Form Field Pattern
```typescript
<FormField>
  <FormFieldLabel>{label}</FormFieldLabel>
  <Input
    variant="secondary"
    value={value}
    onChange={handleChange}
    placeholder={placeholder}
    endAdornment={expandIcon ? <ExpandIconButton /> : undefined}
  />
</FormField>
```

### Dialog Pattern
```typescript
<Dialog open={open} onOpenChange={onClose} size="large">
  <SplitLayout
    startItem={<DialogHeader header={title} preheader={subtitle} />}
    endItem={<CloseButton />}
  />
  <DialogContent>
    {/* Content */}
  </DialogContent>
  <DialogActions>
    <Button appearance="bordered">Cancel</Button>
    <Button sentiment="accented">Confirm</Button>
  </DialogActions>
</Dialog>
```

## 🎨 Visual Design Principles

### Layout
- **Cards**: Expandable with hover states
- **Spacing**: Consistent Salt spacing tokens
- **Typography**: Salt typography scale
- **Colors**: Semantic color system

### Interactions
- **Hover**: Reveals additional actions
- **Click**: Primary actions (expand, edit)
- **Drag**: Node positioning and connections
- **Context**: Right-click menus where appropriate

### Accessibility
- **Focus management**: Proper tab order
- **ARIA labels**: Screen reader support
- **Keyboard navigation**: All actions keyboard accessible
- **Color contrast**: Meets WCAG guidelines

---

## 📚 Future Development Guide

### For LLMs Building Similar Systems

**Core Requirements**:
1. Visual node-based editor with ReactFlow
2. Zustand state management with persistence
3. Salt Design System for professional UI
4. TypeScript for type safety
5. Drag-and-drop functionality with react-dnd

**Key Implementation Patterns**:
1. **Node Components**: Each node type is a separate component
2. **Hover States**: Actions appear on hover, positioned absolutely
3. **Form Synchronization**: Two-way binding between local and global state
4. **Handle System**: Multiple connection points per node
5. **Dialog System**: Fullscreen editing for complex inputs
6. **Icon Consistency**: Use design system icons throughout

**Critical Code Locations**:
- **State Management**: `src/store/flowStore.ts`
- **Node Components**: `src/components/FlowNodes/`
- **Main Flow**: `src/components/AgenticSystemFlow.tsx`
- **Type Definitions**: `src/types/flow.ts`
- **UI Components**: `src/components/` (dialogs, panels, etc.)

This system demonstrates enterprise-grade UI/UX patterns suitable for professional AI workflow builders with proper state management, visual consistency, and user experience design.