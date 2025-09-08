import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogActions, Button, SplitLayout } from '@salt-ds/core';
import { CloseIcon } from '@salt-ds/icons';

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
    <Dialog
      open={isOpen}
      onOpenChange={(value) => !value && onClose()}
      size="large"
      aria-labelledby="json-export-dialog"
    >
      <SplitLayout
        align="center"
        startItem={
          <DialogHeader
            header="Agentic System Export"
            preheader="JSON Configuration"
          />
        }
        endItem={
          <Button
            appearance="transparent"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <CloseIcon />
          </Button>
        }
      />

      <DialogContent
        style={{
          height: "600px",
          padding: "var(--salt-spacing-100)",
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div style={{
          fontSize: '14px',
          color: 'var(--salt-content-secondary-foreground)',
          marginBottom: 'var(--salt-spacing-100)',
        }}>
          This is the JSON representation of your agentic system flow:
        </div>

        <pre style={{
          flex: 1,
          backgroundColor: 'var(--salt-container-secondary-background)',
          border: 'var(--salt-borderStyle-solid) var(--salt-separable-secondary-borderColor) var(--salt-size-fixed-100)',
          borderRadius: 'var(--salt-corner-weaker)',
          padding: 'var(--salt-spacing-150)',
          fontSize: '12px',
          fontFamily: 'Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
          overflow: 'auto',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          lineHeight: '1.5',
          color: 'var(--salt-content-primary-foreground)',
          margin: '0',
          resize: 'none',
        }}>
          {JSON.stringify(jsonData, null, 2)}
        </pre>

        <div style={{
          marginTop: 'var(--salt-spacing-100)',
          fontSize: '12px',
          color: 'var(--salt-content-secondary-foreground)',
          textAlign: 'center',
        }}>
          {jsonData.nodes?.length || 0} nodes • {jsonData.edges?.length || 0} connections
        </div>
      </DialogContent>

      <DialogActions>
        <Button
          appearance="bordered"
          onClick={onClose}
          style={{ marginRight: "auto" }}
        >
          Close
        </Button>
        <Button
          sentiment="neutral"
          onClick={handleCopyToClipboard}
        >
          Copy to Clipboard
        </Button>
        <Button
          sentiment="accented"
          onClick={handleDownload}
        >
          Download JSON
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default JsonExportDialog;