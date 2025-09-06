import React from 'react';
import { Button } from '@salt-ds/core';

interface JsonExportDialogProps {
  isOpen: boolean;
  jsonData: any;
  onClose: () => void;
}

const JsonExportDialog: React.FC<JsonExportDialogProps> = ({ isOpen, jsonData, onClose }) => {
  if (!isOpen) return null;

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(jsonData, null, 2));
      alert('JSON copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = () => {
    const dataStr = JSON.stringify(jsonData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `agentic-flow-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        maxWidth: '800px',
        maxHeight: '80vh',
        width: '90vw',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          paddingBottom: '16px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>
            🔄 Agentic System JSON Export
          </h2>
          <Button variant="secondary" onClick={onClose}>
            ✕
          </Button>
        </div>

        {/* Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          marginBottom: '16px'
        }}>
          <div style={{
            fontSize: '14px',
            color: '#6b7280',
            marginBottom: '12px'
          }}>
            This is the JSON representation of your agentic system flow:
          </div>

          <pre style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '16px',
            fontSize: '12px',
            fontFamily: 'Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            lineHeight: '1.5',
            color: '#1e293b'
          }}>
            {JSON.stringify(jsonData, null, 2)}
          </pre>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid #e5e7eb'
        }}>
          <Button variant="secondary" onClick={handleCopyToClipboard}>
            📋 Copy to Clipboard
          </Button>
          <Button variant="secondary" onClick={handleDownload}>
            💾 Download JSON
          </Button>
          <Button variant="cta" onClick={onClose}>
            Close
          </Button>
        </div>

        {/* Stats */}
        <div style={{
          marginTop: '12px',
          fontSize: '12px',
          color: '#9ca3af',
          textAlign: 'center'
        }}>
          {jsonData.nodes?.length || 0} nodes • {jsonData.edges?.length || 0} connections
        </div>
      </div>
    </div>
  );
};

export default JsonExportDialog;