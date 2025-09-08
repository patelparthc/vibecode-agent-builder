import React, { useState } from 'react';
import { Button } from '@salt-ds/core';
import { getNodesBounds, getViewportForBounds, useReactFlow } from 'reactflow';
import { toPng } from 'html-to-image';
import { useFlowStore } from '../store/flowStore';
import JsonExportDialog from './JsonExportDialog';
import { DeleteIcon, ExportIcon, ExportSolidIcon, FolderOpenIcon, ImageIcon, PlayIcon, SaveIcon, SaveSolidIcon } from '@salt-ds/icons';
const imageWidth = 1024;
const imageHeight = 768;
const FlowToolbar: React.FC = () => {
  const { nodes, edges, clearFlow, exportFlow, loadFlow, startFullSystemTest, isTestingFullSystem } = useFlowStore();
  const { getNodes, fitView } = useReactFlow();
  const [showJsonDialog, setShowJsonDialog] = useState(false);
  const [jsonData, setJsonData] = useState(null);

  const handleSave = () => {
    const flowData = exportFlow();
    setJsonData(flowData);
    setShowJsonDialog(true);
  };

  const handleLoad = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const flowData = JSON.parse(e.target?.result as string);
            if (flowData.nodes && flowData.edges) {
              loadFlow(flowData.nodes, flowData.edges);
            } else {
              console.error('Invalid flow file format');
            }
          } catch (error) {
            console.error('Error parsing flow file:', error);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleExportImage = async () => {

    try {
      const reactFlowNodes = getNodes();

      if (reactFlowNodes.length === 0) {
        alert('No nodes to export. Please add some agents to the flow first.');
        return;
      }

      // Use ReactFlow's built-in fitView to fit all nodes in view
      fitView({
        duration: 300
      });

      // Wait for the view to settle
      await new Promise(resolve => setTimeout(resolve, 500));

      // Find the main ReactFlow container and take a screenshot
      const reactFlowElement = document.querySelector('.react-flow__viewport');
      if (!reactFlowElement) {
        console.error('ReactFlow container not found');
        return;
      }

      // we calculate a transform for the nodes so that all nodes are visible
      // we then overwrite the transform of the `.react-flow__viewport` element
      // with the style option of the html-to-image library
      const nodesBounds = getNodesBounds(getNodes());
      const viewport = getViewportForBounds(nodesBounds, imageWidth, imageHeight, 0.5, 2);

      // Take screenshot with simple settings

      const dataUri = await toPng(reactFlowElement as HTMLElement, {
        pixelRatio: 2,
        backgroundColor: 'white',
        quality: 0.95,
        width: imageWidth,
        height: imageHeight,
        style: {
          width: `${imageWidth}px`,
          height: `${imageHeight}px`,
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
        },
      })


      // Download the image
      const link = document.createElement('a');
      link.download = `agentic-flow-${Date.now()}.png`;
      link.href = dataUri;
      link.click();

    } catch (error) {
      console.error('Error exporting image:', error);
      alert('Error exporting image. Please try again.');
    }
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the entire flow? This action cannot be undone.')) {
      clearFlow();
    }
  };



  return (
    <div className="flow-toolbar" style={{
      position: 'absolute',
      top: '16px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 1000,
      background: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '8px',
      display: 'flex',
      gap: '4px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    }}>
      <Button variant="secondary" onClick={handleSave} disabled={nodes.length === 0} title="Save flow to file">
        <SaveIcon />
      </Button>

      <Button variant="secondary" onClick={handleLoad} title="Load flow from file">
        <FolderOpenIcon />
      </Button>

      <div style={{ width: '1px', background: '#e5e7eb', margin: '0 4px' }} />

      <Button
        variant={isTestingFullSystem ? "cta" : "secondary"}
        onClick={() => startFullSystemTest()}
        disabled={nodes.length === 0}
        title="Test full system"
        style={{
          backgroundColor: isTestingFullSystem ? '#10b981' : undefined,
          color: isTestingFullSystem ? 'white' : undefined,
        }}
      >
        <PlayIcon />
      </Button>

      <Button variant="secondary" onClick={handleExportImage} disabled={nodes.length === 0} title="Export as image">
        <ImageIcon />
      </Button>

      <div style={{ width: '1px', background: '#e5e7eb', margin: '0 4px' }} />

      <Button variant="secondary" onClick={handleClear} disabled={nodes.length === 0} title="Clear flow">
        <DeleteIcon />
      </Button>

      {/* <div className="flow-stats" style={{
        marginLeft: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '12px',
        color: '#6b7280',
        paddingLeft: '12px',
        borderLeft: '1px solid #e5e7eb'
      }}>
        <span>Nodes: {nodes.length}</span>
        <span>Connections: {edges.length}</span>
      </div> */}

      <JsonExportDialog
        isOpen={showJsonDialog}
        jsonData={jsonData}
        onClose={() => setShowJsonDialog(false)}
      />
    </div>
  );
};

export default FlowToolbar;