import React, { useState } from 'react';
import { Card, Input, Button, FormField } from '@salt-ds/core';
import { SparkleSolidIcon, DatabaseIcon, SettingsIcon } from '@salt-ds/icons';
import { useFlowStore } from '../store/flowStore';
import { AgentNodeData, ModelNodeData, ToolNodeData } from '../types/flow';

const NodeDetailsPanel: React.FC = () => {
  const { selectedNodeId, nodes, updateNode, removeNode, setSelectedNode } = useFlowStore();
  const [formData, setFormData] = useState<Record<string, any>>({});

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  React.useEffect(() => {
    if (selectedNode) {
      setFormData(selectedNode.data);
    }
  }, [selectedNode]);

  if (!selectedNodeId || !selectedNode) {
    return (
      <div className="node-details-panel" style={{ 
        width: '300px', 
        height: '100vh', 
        borderLeft: '1px solid #e5e7eb',
        backgroundColor: '#f9fafb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '16px',
        padding: '32px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '48px', opacity: 0.3 }}>⚙️</div>
        <div style={{ color: '#6b7280' }}>
          <h3 style={{ margin: 0, fontSize: '16px' }}>No Node Selected</h3>
          <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>
            Click on a node to configure its properties
          </p>
        </div>
      </div>
    );
  }

  const handleInputChange = (key: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleConfigChange = (key: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        [key]: value,
      },
    }));
  };

  const handleSave = () => {
    updateNode(selectedNodeId, formData);
  };

  const handleDelete = () => {
    removeNode(selectedNodeId);
    setSelectedNode(null);
  };

  const handleClose = () => {
    setSelectedNode(null);
  };

  const getNodeTypeIcon = () => {
    const iconStyle = { color: '#3b82f6', fontSize: '18px' };
    switch (selectedNode.type) {
      case 'agent':
        return <SparkleSolidIcon size={1.2} style={iconStyle} />;
      case 'model':
        return <DatabaseIcon size={1.2} style={{ ...iconStyle, color: '#10b981' }} />;
      case 'tool':
        return <SettingsIcon size={1.2} style={{ ...iconStyle, color: '#f59e0b' }} />;
      default:
        return <SettingsIcon size={1.2} style={{ ...iconStyle, color: '#6b7280' }} />;
    }
  };

  const renderAgentConfig = (data: AgentNodeData) => (
    <div style={{ display: 'grid', gap: '16px' }}>
      <div>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Agent Type</label>
        <select
          value={data.type}
          onChange={(e) => handleInputChange('type', e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
          }}
        >
          <option value="llm">LLM Agent</option>
          <option value="sequential">Sequential Agent</option>
          <option value="parallel">Parallel Agent</option>
          <option value="loop">Loop Agent</option>
          <option value="conditional">Conditional Agent</option>
          <option value="custom">Custom Agent</option>
        </select>
      </div>

      {data.type === 'llm' && (
        <>
          <FormField label="Temperature">
            <Input
              type="number"
              step="0.1"
              min="0"
              max="2"
              value={data.config.temperature || 0.7}
              onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
            />
          </FormField>
          <FormField label="Max Tokens">
            <Input
              type="number"
              value={data.config.maxTokens || 1000}
              onChange={(e) => handleConfigChange('maxTokens', parseInt(e.target.value))}
            />
          </FormField>
        </>
      )}

      {data.type === 'parallel' && (
        <FormField label="Max Concurrent">
          <Input
            type="number"
            min="1"
            max="10"
            value={data.config.maxConcurrent || 3}
            onChange={(e) => handleConfigChange('maxConcurrent', parseInt(e.target.value))}
          />
        </FormField>
      )}

      {data.type === 'loop' && (
        <>
          <FormField label="Max Iterations">
            <Input
              type="number"
              min="1"
              max="100"
              value={data.config.maxIterations || 10}
              onChange={(e) => handleConfigChange('maxIterations', parseInt(e.target.value))}
            />
          </FormField>
          <FormField label="Condition">
            <Input
              value={data.config.condition || ''}
              onChange={(e) => handleConfigChange('condition', e.target.value)}
              placeholder="e.g., count < 5"
            />
          </FormField>
        </>
      )}
    </div>
  );

  const renderModelConfig = (data: ModelNodeData) => {
    if (!data) return <div>No model data available</div>;
    
    return (
      <div style={{ display: 'grid', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Provider</label>
          <select
            value={data.provider || 'openai'}
            onChange={(e) => handleInputChange('provider', e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
          }}
        >
          <option value="openai">OpenAI</option>
          <option value="anthropic">Anthropic</option>
          <option value="local">Local</option>
          <option value="huggingface">Hugging Face</option>
        </select>
      </div>

      <FormField label="Model Version">
        <Input
          value={data.version || ''}
          onChange={(e) => handleInputChange('version', e.target.value)}
        />
      </FormField>

      <FormField label="Temperature">
        <Input
          type="number"
          step="0.1"
          min="0"
          max="2"
          value={data.config?.temperature || 0.7}
          onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
        />
      </FormField>

      <FormField label="Max Tokens">
        <Input
          type="number"
          value={data.config?.maxTokens || 1000}
          onChange={(e) => handleConfigChange('maxTokens', parseInt(e.target.value))}
        />
      </FormField>
      </div>
    );
  };

  const renderToolConfig = (data: ToolNodeData) => (
    <div style={{ display: 'grid', gap: '16px' }}>
      <div>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Category</label>
        <select
          value={data.category}
          onChange={(e) => handleInputChange('category', e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
          }}
        >
          <option value="search">Search</option>
          <option value="database">Database</option>
          <option value="code">Code</option>
          <option value="api">API</option>
          <option value="file">File</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Parameters</label>
        <textarea
          value={JSON.stringify(data.parameters, null, 2)}
          onChange={(e) => {
            try {
              const parsed = JSON.parse(e.target.value);
              handleInputChange('parameters', parsed);
            } catch (error) {
              // Invalid JSON, ignore
            }
          }}
          style={{
            width: '100%',
            minHeight: '100px',
            padding: '8px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            fontFamily: 'monospace',
            fontSize: '12px',
            resize: 'vertical',
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="node-details-panel" style={{ 
      width: '300px', 
      height: '100vh', 
      borderLeft: '1px solid #e5e7eb',
      backgroundColor: '#f9fafb',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{ 
        padding: '16px', 
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '20px' }}>{getNodeTypeIcon()}</span>
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
            Node Configuration
          </h2>
        </div>
        <Button variant="secondary" onClick={handleClose}>
          ✕
        </Button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
        <Card style={{ marginBottom: '16px', padding: '16px' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: 'bold' }}>
            Basic Information
          </h3>
          
          <div style={{ display: 'grid', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Name</label>
              <input
                value={formData.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Description</label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                style={{
                  width: '100%',
                  minHeight: '60px',
                  padding: '8px',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                  resize: 'vertical',
                }}
              />
            </div>
          </div>
        </Card>

        <Card style={{ padding: '16px' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: 'bold' }}>
            Configuration
          </h3>
          <div style={{ paddingTop: '8px' }}>
            {selectedNode.type === 'agent' && renderAgentConfig(formData as AgentNodeData)}
            {selectedNode.type === 'model' && renderModelConfig(formData as ModelNodeData)}
            {selectedNode.type === 'tool' && renderToolConfig(formData as ToolNodeData)}
          </div>
        </Card>
      </div>

      {/* Actions */}
      <div style={{ 
        padding: '16px', 
        borderTop: '1px solid #e5e7eb',
        backgroundColor: 'white',
        display: 'flex',
        gap: '8px'
      }}>
        <Button variant="cta" onClick={handleSave} style={{ flex: 1 }}>
          💾 Save
        </Button>
        <Button variant="secondary" onClick={handleDelete}>
          🗑️
        </Button>
      </div>
    </div>
  );
};

export default NodeDetailsPanel;