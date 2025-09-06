import React from 'react';
import { useFlowStore } from '../store/flowStore';

const DebugPanel: React.FC = () => {
  const { nodes, edges, draggedItem } = useFlowStore();
  
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      top: '80px',
      right: '16px',
      width: '200px',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      color: 'white',
      padding: '12px',
      borderRadius: '8px',
      fontSize: '12px',
      fontFamily: 'monospace',
      zIndex: 9999,
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
        🐛 Debug Panel
      </div>
      <div>Nodes: {nodes.length}</div>
      <div>Edges: {edges.length}</div>
      <div>Dragged Item: {draggedItem?.data?.name || 'None'}</div>
      
      {nodes.length > 0 && (
        <div style={{ marginTop: '8px' }}>
          <div style={{ fontWeight: 'bold' }}>Last Node:</div>
          <div>{nodes[nodes.length - 1]?.data?.name}</div>
          <div>Type: {nodes[nodes.length - 1]?.type}</div>
        </div>
      )}
      
      <div style={{ 
        marginTop: '8px', 
        padding: '4px', 
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '4px',
        fontSize: '10px'
      }}>
        Try dragging components from the sidebar to the canvas
      </div>
    </div>
  );
};

export default DebugPanel;