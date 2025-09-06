import React, { useState } from 'react';
import { useFlowStore } from '../store/flowStore';

const DragDropTest: React.FC = () => {
  const [testResults, setTestResults] = useState<string[]>([]);
  const { nodes, addNode, draggedItem } = useFlowStore();
  
  const addTestResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const handleTestDrag = (e: React.DragEvent) => {
    addTestResult('🖱️ Test drag started');
    e.dataTransfer.setData('test', 'drag-data');
  };

  const handleTestDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('test');
    addTestResult(`📦 Test drop received: ${data}`);
    
    // Test adding a node directly
    const testNode = {
      id: `test-${Date.now()}`,
      type: 'agent',
      position: { x: 100, y: 100 },
      data: {
        id: `test-${Date.now()}`,
        type: 'llm' as const,
        name: 'Test Agent',
        description: 'Test node',
        config: {}
      }
    };
    
    addTestResult('➕ Adding test node...');
    addNode(testNode);
    addTestResult(`✅ Node added. Total nodes: ${nodes.length + 1}`);
  };

  const addNodeDirectly = () => {
    const testNode = {
      id: `direct-${Date.now()}`,
      type: 'agent',
      position: { x: 200 + Math.random() * 100, y: 150 + Math.random() * 100 },
      data: {
        id: `direct-${Date.now()}`,
        type: 'llm' as const,
        name: `Direct Agent ${nodes.length + 1}`,
        description: 'Directly added node',
        config: { temperature: 0.7 }
      }
    };
    
    addTestResult('🎯 Adding node directly (bypass drag/drop)...');
    addTestResult(`📍 Node position: (${testNode.position.x}, ${testNode.position.y})`);
    addTestResult(`📊 Node data: ${JSON.stringify(testNode.data)}`);
    
    addNode(testNode);
    addTestResult(`✅ Direct node added. Total nodes: ${nodes.length + 1}`);
    
    // Force a small delay and check again
    setTimeout(() => {
      addTestResult(`🔍 After timeout - Total nodes: ${nodes.length}`);
    }, 100);
  };

  const addBasicNode = () => {
    // Add a super simple node to test basic ReactFlow functionality
    const basicNode = {
      id: `basic-${Date.now()}`,
      type: 'default', // Use ReactFlow's built-in default node type
      position: { x: 100, y: 100 },
      data: { 
        label: `Basic Node ${nodes.length + 1}` 
      }
    };
    
    addTestResult('🔧 Adding basic ReactFlow node...');
    addNode(basicNode);
    addTestResult(`✅ Basic node added. Should appear as default node.`);
  };

  const handleTestOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const clearResults = () => setTestResults([]);

  return (
    <div style={{ 
      position: 'fixed', 
      bottom: '20px', 
      left: '20px', 
      width: '300px',
      backgroundColor: 'white',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      padding: '16px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      zIndex: 10000
    }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 'bold' }}>
        🧪 Drag & Drop Test
      </h3>
      
      {/* Test draggable */}
      <div 
        draggable
        onDragStart={handleTestDrag}
        style={{
          padding: '8px 12px',
          backgroundColor: '#3b82f6',
          color: 'white',
          borderRadius: '4px',
          cursor: 'grab',
          marginBottom: '8px',
          textAlign: 'center'
        }}
      >
        🎯 Drag Me (Test)
      </div>

      {/* Test drop zone */}
      <div
        onDrop={handleTestDrop}
        onDragOver={handleTestOver}
        style={{
          padding: '20px',
          border: '2px dashed #6b7280',
          borderRadius: '4px',
          textAlign: 'center',
          marginBottom: '12px',
          backgroundColor: '#f9fafb'
        }}
      >
        📦 Drop Here (Test)
      </div>

      {/* Store info */}
      <div style={{ fontSize: '12px', marginBottom: '8px' }}>
        <div>Nodes in store: {nodes.length}</div>
        <div>Dragged item: {draggedItem?.data?.name || 'None'}</div>
      </div>

      {/* Results */}
      <div style={{ maxHeight: '100px', overflowY: 'auto', fontSize: '11px' }}>
        {testResults.map((result, i) => (
          <div key={i} style={{ marginBottom: '2px' }}>{result}</div>
        ))}
      </div>
      
      <div style={{ display: 'flex', gap: '4px' }}>
        <button 
          onClick={clearResults}
          style={{ 
            padding: '4px 8px', 
            fontSize: '11px', 
            border: '1px solid #ccc',
            borderRadius: '3px',
            backgroundColor: 'white'
          }}
        >
          Clear
        </button>
        <button 
          onClick={addNodeDirectly}
          style={{ 
            padding: '4px 8px', 
            fontSize: '11px', 
            border: '1px solid #3b82f6',
            borderRadius: '3px',
            backgroundColor: '#3b82f6',
            color: 'white'
          }}
        >
          Add Node
        </button>
        <button 
          onClick={addBasicNode}
          style={{ 
            padding: '4px 8px', 
            fontSize: '11px', 
            border: '1px solid #10b981',
            borderRadius: '3px',
            backgroundColor: '#10b981',
            color: 'white'
          }}
        >
          Basic Node
        </button>
      </div>
    </div>
  );
};

export default DragDropTest;