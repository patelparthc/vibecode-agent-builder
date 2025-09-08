import React, { useState } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card, Button, StackLayout, FlexLayout, H3, Text, FormField, Input, FormFieldLabel } from '@salt-ds/core';
import { DatabaseIcon, ChevronDownIcon, ChevronUpIcon } from '@salt-ds/icons';
import { ModelNodeData } from '../../types/flow';
import { useFlowStore } from '../../store/flowStore';

// CSS animation keyframes for model node
const modelAnimationStyles = `
  @keyframes fadeInSlideDown {
    0% {
      opacity: 0;
      transform: translateY(-10px) scaleY(0.8);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scaleY(1);
    }
  }
`;

// Inject styles into document head
if (typeof document !== 'undefined' && !document.getElementById('model-node-animations')) {
  const style = document.createElement('style');
  style.id = 'model-node-animations';
  style.textContent = modelAnimationStyles;
  document.head.appendChild(style);
}

const ModelNode: React.FC<NodeProps<ModelNodeData>> = ({ data, selected, id }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [formData, setFormData] = useState<ModelNodeData>(data);
  const { updateNode } = useFlowStore();

  // Sync form data when node data changes
  React.useEffect(() => {
    setFormData(data);
  }, [data]);

  const handleInputChange = (key: string, value: any) => {
    const newData = { ...formData, [key]: value };
    setFormData(newData);
    updateNode(id, newData);
  };

  const handleConfigChange = (key: string, value: any) => {
    const newData = {
      ...formData,
      config: { ...formData.config, [key]: value },
    };
    setFormData(newData);
    updateNode(id, newData);
  };

  // Safety check
  if (!data) {
    console.error('ModelNode: No data provided');
    return <div>Error: No data</div>;
  }

  const getProviderIcon = () => {
    return <DatabaseIcon size={1} style={{ color: '#10b981' }} />;
  };

  return (
    <StackLayout style={{
      width: isExpanded ? '250px' : '180px',
      position: 'relative',
      transition: 'width 0.3s ease-in-out'
    }} align="center">
      <Card
        accent={isExpanded ? 'top' : 'left'}
        hoverable
        className={`model-node ${selected ? 'selected' : ''}`}
        style={{
          border: selected ? '0.5px solid #10b981' : '1px solid var(--salt-separable-secondary-borderColor)',
          borderRadius: '3px',
          transition: 'all 0.3s ease-in-out',
          width: '100%',
          zIndex: 1,
          overflow: 'visible',
          '--saltCard-accent-color': "#10b981",
          '--salt-accent-primary-background': '#10b981',
          '--salt-accent-primary-borderColor': '#10b981'
        } as React.CSSProperties}
      >

        <StackLayout gap={2} align="start" style={{ padding: '4px' }}>
          <FlexLayout justify="space-between" align="center" style={{ width: '100%', minHeight: '36px' }}>
            <FlexLayout align="center" gap={2} style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{getProviderIcon()}</div>
              <StackLayout gap={0} align="start" style={{ justifyContent: 'center' }}>
                <H3 style={{ margin: 0, color: 'var(--salt-content-primary-foreground)', lineHeight: 1.1 }}>
                  {data.name || 'Unnamed Model'}
                </H3>
                <Text style={{
                  fontSize: '11px',
                  color: 'var(--salt-accent-primary-foreground)',
                  textTransform: 'capitalize',
                  fontWeight: 'var(--salt-text-fontWeight-strong)',
                  lineHeight: 1.1
                }}>
                  {data.provider || 'Unknown Provider'}
                </Text>
              </StackLayout>
            </FlexLayout>
            <Button
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              style={{ fontSize: '12px', minWidth: '24px', padding: '4px' }}
            >
              {isExpanded ? <ChevronUpIcon size={0.75} /> : <ChevronDownIcon size={0.75} />}
            </Button>
          </FlexLayout>

          <div style={{ fontSize: '11px', color: '#6b7280' }}>
            <div>Version: {data.version || 'Unknown'}</div>
            {!isExpanded && data.config?.temperature !== undefined && (
              <div>Temp: {data.config.temperature}</div>
            )}
            {!isExpanded && data.config?.maxTokens && (
              <div>Max Tokens: {data.config.maxTokens}</div>
            )}
          </div>

          {isExpanded && (
            <div style={{
              marginTop: '12px',
              paddingTop: '12px',
              width: '100%',
              borderTop: '1px solid #e5e7eb',
              fontSize: '10px',
              animation: 'fadeInSlideDown 0.3s ease-in-out',
              transformOrigin: 'top'
            }}>
              <StackLayout gap={2} align="start" style={{ width: '100%' }}>
                {/* <Text style={{ marginBottom: '4px', fontWeight: 'var(--salt-text-fontWeight-strong)', color: 'var(--salt-content-primary-foreground)' }}>Basic Info:</Text>

                <FormField>
                  <FormFieldLabel>Name:</FormFieldLabel>
                  <FormField>
                    <Input
                      variant='secondary'
                      value={formData.name || ''}
                      onChange={(e) => handleInputChange('name', (e.target as HTMLInputElement).value)}
                    />
                  </FormField>
                </FormField>

                <FormField>
                  <FormFieldLabel>Provider:</FormFieldLabel>
                  <FormField>
                    <Input
                      variant='secondary'
                      value={formData.provider || 'openai'}
                      onChange={(e) => handleInputChange('provider', (e.target as HTMLInputElement).value)}
                      placeholder="e.g., openai, anthropic, local, huggingface"
                    />
                  </FormField>
                </FormField>

                <FormField>
                  <FormFieldLabel>Model Version:</FormFieldLabel>
                  <FormField>
                    <Input
                      variant='secondary'
                      value={formData.version || ''}
                      onChange={(e) => handleInputChange('version', (e.target as HTMLInputElement).value)}
                    />
                  </FormField>
                </FormField> */}

                <Text style={{ marginTop: '4px', marginBottom: '4px', fontWeight: 'var(--salt-text-fontWeight-strong)', color: 'var(--salt-content-primary-foreground)' }}>LLM Configuration:</Text>

                <FormField>
                  <FormFieldLabel>Temperature:</FormFieldLabel>
                  <FormField>
                    <Input
                      variant='secondary'
                      value={formData.config?.temperature?.toString() || '0.7'}
                      onChange={(e) => handleConfigChange('temperature', parseFloat((e.target as HTMLInputElement).value))}
                      placeholder="0.0 - 2.0"
                    />
                  </FormField>
                </FormField>

                <FormField>
                  <FormFieldLabel>Max Tokens:</FormFieldLabel>
                  <FormField>
                    <Input
                      variant='secondary'
                      value={formData.config?.maxTokens?.toString() || '1000'}
                      onChange={(e) => handleConfigChange('maxTokens', parseInt((e.target as HTMLInputElement).value))}
                      placeholder="Max response tokens"
                    />
                  </FormField>
                </FormField>

                {/* <FormField>
                  <FormFieldLabel>System Prompt:</FormFieldLabel>
                  <FormField>
                    <Input
                      variant='secondary'
                      value={formData.config?.systemPrompt || ''}
                      onChange={(e) => handleConfigChange('systemPrompt', (e.target as HTMLInputElement).value)}
                      placeholder="Enter system prompt..."
                    />
                  </FormField>
                </FormField> */}

                <FormField>
                  <FormFieldLabel>Provider Configuration:</FormFieldLabel>
                  <FormField>
                    <Input
                      variant='secondary'
                      value={`${formData.provider || 'openai'} - v${formData.version || '1.0'}`}
                      disabled
                    />
                  </FormField>
                </FormField>
              </StackLayout>
            </div>
          )}

        </StackLayout>
      </Card>

      <Handle
        type="source"
        position={Position.Right}
        style={{
          position: 'absolute',
          right: '-6px',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 10,
          background: '#10b981'
        }}
      />
    </StackLayout>
  );
};

export default React.memo(ModelNode);