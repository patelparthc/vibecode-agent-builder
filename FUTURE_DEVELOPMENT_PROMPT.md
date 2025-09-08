# Future Development Prompt Template

## 🎯 Building an Agentic System Flow Builder

Use this prompt template when you want to build a similar visual workflow builder or extend this system:

---

## Base System Prompt

```
I want you to build/extend a professional Agentic System Flow Builder - a visual drag-and-drop interface for creating AI agent workflows. This is an enterprise-grade application with the following specifications:

## Core Technology Stack
- React 19 + TypeScript + Vite for modern frontend
- ReactFlow 11.11.4 for visual node-based editing
- Zustand 5.0.1 with Immer + Persist for state management  
- Salt Design System (@salt-ds/core, @salt-ds/icons, @salt-ds/theme) for professional UI
- react-dnd 16.0.1 for advanced drag-and-drop functionality

## System Architecture Requirements

### 1. Node Types System
Create these primary node types:
- **Agent Nodes**: LLM agents (use SparkleSolidIcon), Workflow agents (Sequential, Parallel, Loop, Conditional)
- **Model Nodes**: AI model providers (OpenAI, Anthropic, Local, HuggingFace) with DatabaseIcon
- **Tool Nodes**: External tools and APIs with category-based icons and colors

### 2. State Management Pattern
Implement Zustand store with these key patterns:
- Immer middleware for immutable updates
- Persist middleware for localStorage persistence
- Actions: addNode, updateNode, removeNode, addEdge, removeEdge, cleanupDanglingEdges
- Special functions: getRootAgentId() for first-agent logic

### 3. Root Agent System
CRITICAL FEATURE: First agent added to canvas becomes "root agent":
- No top connection handle (agents-input)
- Green border (#10b981) and "ROOT" badge
- Special visual treatment to indicate system entry point

### 4. Component Patterns

#### Node Component Structure:
```typescript
const [isExpanded, setIsExpanded] = useState(false);
const [isHovered, setIsHovered] = useState(false);
const [showAgentDialog, setShowAgentDialog] = useState(false);

// Hover-based action buttons (bottom-right positioning)
{isHovered && (
  <div style={{
    position: 'absolute', bottom: '8px', right: '8px',
    display: 'flex', gap: '4px',
    animation: 'fadeInSlideDown 0.2s ease-in-out'
  }}>
    <Button><AddIcon /></Button>
    <Button onClick={handleDeleteAgent}><DeleteIcon /></Button>
  </div>
)}
```

#### Form Field Pattern:
```typescript
<FormField>
  <FormFieldLabel>{fieldLabel}</FormFieldLabel>
  <Input
    variant="secondary"
    value={value}
    onChange={handleInputChange}
    placeholder={meaningfulPlaceholder}
    endAdornment={
      <div onClick={() => openFullscreenDialog(field)}>
        <ExpandIcon size={1} />
      </div>
    }
  />
</FormField>
```

### 5. Key Features to Implement

#### A. Expandable Detailed Editing
- Single-line inputs with expand icons
- FullscreenInstructionDialog for detailed content editing
- Dialog design matching Salt Design System large dialog pattern
- Fields: Description, Instruction, Output Key, Struct Op, Global Instruction

#### B. Multi-Handle Connection System
Agent nodes need multiple connection points:
- Top handle: 'agents-input' (except root agent)
- Left handles: 'model-input' (green), 'tools-input' (orange)
- Bottom handle: source connection (blue)
- Dynamic positioning based on expanded/collapsed state

#### C. Form Synchronization Pattern
```typescript
// Two-way sync between local state and global store
useEffect(() => {
  setFormData(prevFormData => ({
    ...prevFormData,
    ...data
  }));
}, [data]);

const handleInputChange = (key: string, value: any) => {
  const newData = { ...formData, [key]: value };
  setFormData(newData);
  setTimeout(() => updateNode(id, newData), 0);
};
```

### 6. Visual Design Requirements

#### Color System:
- Agent nodes: Blue (#3b82f6)
- Model nodes: Green (#10b981)
- Tool nodes: Orange (#f59e0b) NOT red
- Root agents: Green border (#10b981)
- Error states: Red (#ef4444)

#### Icon System:
- Agents: SparkleSolidIcon (NOT UserIcon)
- Models: DatabaseIcon
- Tools: SettingsIcon
- Actions: AddIcon, DeleteIcon, PlayIcon, ExpandIcon
- Consistent sizing: size={0.75} for buttons, size={1} for headers

#### Animation System:
```css
@keyframes fadeInSlideDown {
  0% { opacity: 0; transform: translateY(-10px) scaleY(0.8); }
  100% { opacity: 1; transform: translateY(0) scaleY(1); }
}
```

### 7. File Structure Requirements
```
src/
├── components/
│   ├── FlowNodes/          # AgentNode.tsx, ModelNode.tsx, ToolNode.tsx, WorkflowAgentNode.tsx
│   ├── AgentSelectionDialog.tsx
│   ├── FullscreenInstructionDialog.tsx
│   ├── AgenticSystemFlow.tsx (main flow component)
│   ├── SidebarPanel.tsx
│   ├── EmptyState.tsx
│   └── ChatTestDialog.tsx
├── store/
│   └── flowStore.ts        # Zustand store with all state management
├── types/
│   └── flow.ts            # TypeScript interfaces
└── utils/
```

### 8. Critical Implementation Details

#### Handle Positioning:
```typescript
// Dynamic positioning based on expand state
style={{ 
  top: isExpanded ? '25%' : '68%',  // Model handle
  transition: 'top 0.3s ease-in-out'
}}
```

#### Dialog Integration:
- Use Salt Design System Dialog with size="large"
- SplitLayout for header with agent name and field label
- DialogActions with bordered Cancel and accented Save buttons
- MultilineInput for text areas (NOT Textarea - use MultilineInput)

### 9. Testing & Quality Requirements
- Individual agent testing with ChatTestDialog
- Full system testing capability  
- Form validation and error handling
- Responsive design for different screen sizes
- Accessibility compliance with ARIA labels and keyboard navigation

## Implementation Priority Order:
1. Set up base React + TypeScript + Vite project with Salt Design System
2. Implement Zustand store with node/edge management
3. Create ReactFlow integration with custom node types
4. Build AgentNode component with hover states and form fields
5. Implement FullscreenInstructionDialog for detailed editing
6. Add drag-and-drop sidebar with component catalog
7. Create AgentSelectionDialog for adding new agents
8. Implement root agent logic and special visual treatment
9. Add ModelNode and ToolNode components
10. Build WorkflowAgentNode for sequential/parallel/loop agents
11. Add testing dialogs and system validation
12. Polish animations, accessibility, and responsive design

## Quality Standards:
- Professional enterprise-grade UI/UX
- Type-safe TypeScript implementation
- Consistent Salt Design System usage
- Proper state management with Zustand
- Clean component architecture
- Comprehensive error handling
- Smooth animations and micro-interactions
- Accessible keyboard navigation
- Mobile-responsive design considerations
```

---

## Specific Feature Extension Prompts

### Adding New Node Types
```
I want to add a new node type [NODE_TYPE] to the existing Agentic System Flow Builder. 

Requirements:
1. Create new interface in src/types/flow.ts extending base NodeData
2. Build component in src/components/FlowNodes/[NodeType]Node.tsx
3. Follow existing patterns: hover states, form synchronization, Salt Design System
4. Add to nodeTypes registry in AgenticSystemFlow.tsx
5. Include in SidebarPanel.tsx component catalog
6. Use appropriate Salt Design System icon and color scheme
7. Implement proper handle system for connections

The node should have these specific features:
[LIST SPECIFIC FEATURES]

Follow the exact same architectural patterns as AgentNode.tsx and WorkflowAgentNode.tsx.
```

### Extending Dialog Functionality
```
I want to extend the FullscreenInstructionDialog or create a new dialog component for [PURPOSE].

Requirements:
1. Follow Salt Design System large dialog pattern
2. Use SplitLayout for header organization
3. Include agent context (name, type) in dialog header
4. Implement proper form validation and error handling
5. Add smooth animations matching existing system
6. Support keyboard navigation and accessibility
7. Integrate with existing form synchronization patterns

Specific requirements:
[LIST SPECIFIC DIALOG REQUIREMENTS]
```

### Adding Complex Features
```
I want to add [FEATURE_NAME] to the existing Agentic System Flow Builder.

This feature should integrate with:
- Existing Zustand state management (add actions/state as needed)
- Salt Design System components and styling
- Current node hover and interaction patterns
- Existing dialog system and form handling
- ReactFlow integration for visual updates

Requirements:
[LIST SPECIFIC FEATURE REQUIREMENTS]

Maintain consistency with existing code patterns and architectural decisions documented in SYSTEM_DOCUMENTATION.md.
```

---

## Code Quality Checklist

When building or extending this system, ensure:

- [ ] TypeScript interfaces properly defined
- [ ] Zustand actions use Immer for state updates
- [ ] Salt Design System components used consistently
- [ ] Icons updated globally (SparkleSolidIcon for agents)
- [ ] Hover states implemented with proper animations
- [ ] Form synchronization follows established patterns
- [ ] Handle positioning is dynamic and responsive
- [ ] Root agent logic properly implemented
- [ ] Color system follows established palette
- [ ] Accessibility features included (ARIA, keyboard nav)
- [ ] Error handling and validation implemented
- [ ] Build process completes without errors
- [ ] Components are properly memoized where appropriate
- [ ] Event handlers use stopPropagation where needed

---

This template ensures any LLM can understand and extend the system following established patterns and architectural decisions.