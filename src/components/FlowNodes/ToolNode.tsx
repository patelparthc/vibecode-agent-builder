import React, { useState } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card, Button, StackLayout, FlexLayout, H3, Text, FormField, Input, FormFieldLabel } from '@salt-ds/core';
import { SearchIcon, DatabaseIcon, SettingsIcon, GlobeIcon, DocumentIcon, ChevronDownIcon, ChevronUpIcon } from '@salt-ds/icons';
import { ToolNodeData } from '../../types/flow';
import { useFlowStore } from '../../store/flowStore';

// CSS animation keyframes for tool node
const toolAnimationStyles = `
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
if (typeof document !== 'undefined' && !document.getElementById('tool-node-animations')) {
  const style = document.createElement('style');
  style.id = 'tool-node-animations';
  style.textContent = toolAnimationStyles;
  document.head.appendChild(style);
}

const ToolNode: React.FC<NodeProps<ToolNodeData>> = ({ data, selected, id }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [formData, setFormData] = useState<ToolNodeData>(data);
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

  // Safety check
  if (!data) {
    console.error('ToolNode: No data provided');
    return <div>Error: No data</div>;
  }

  const getCategoryColor = () => {
    switch (data.category) {
      case 'search':
        return '#3b82f6';
      case 'database':
        return '#8b5cf6';
      case 'code':
        return '#10b981';
      case 'api':
        return '#f59e0b';
      case 'file':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  const getCategoryIcon = () => {
    const iconStyle = { color: '#f59e0b' }; // Yellow theme for tools
    switch (data.category) {
      case 'search':
        return <SearchIcon size={1} style={iconStyle} />;
      case 'database':
        return <DatabaseIcon size={1} style={iconStyle} />;
      case 'code':
        return <SettingsIcon size={1} style={iconStyle} />;
      case 'api':
        return <GlobeIcon size={1} style={iconStyle} />;
      case 'file':
        return <DocumentIcon size={1} style={iconStyle} />;
      default:
        return <SettingsIcon size={1} style={iconStyle} />;
    }
  };

  return (
    <StackLayout
      style={{
        width: isExpanded ? "220px" : "160px",
        position: "relative",
        transition: "width 0.3s ease-in-out",
      }}
      align="center"
    >
      <Card
        accent={isExpanded ? "top" : "left"}
        hoverable
        className={`tool-node ${selected ? "selected" : ""}`}
        style={
          {
            border: selected
              ? "0.5px solid #f59e0b"
              : "1px solid var(--salt-separable-secondary-borderColor)",
            borderRadius: "3px",
            transition: "all 0.3s ease-in-out",
            width: "100%",
            zIndex: 1,
            overflow: "visible",
            '--saltCard-accent-color': "#f59e0b",

            "--salt-accent-primary-background": "#f59e0b",
            "--salt-accent-primary-borderColor": "#f59e0b",
          } as React.CSSProperties
        }
      >
        <StackLayout gap={1} align="start" style={{ padding: "4px" }}>
          <FlexLayout
            justify="space-between"
            align="center"
            style={{ width: "100%", minHeight: "36px" }}
          >
            <FlexLayout
              align="center"
              gap={2}
              style={{ flex: 1 }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {getCategoryIcon()}
              </div>

              <Text
                styleAs='h4'
                color='primary'
                style={{
                  margin: 0,
                  lineHeight: 1.1,
                }}
              >
                {data.name || "Unnamed Tool"}
              </Text>

            </FlexLayout>
            <Button
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              style={{ fontSize: "12px", minWidth: "24px", padding: "4px" }}
            >
              {isExpanded ? (
                <ChevronUpIcon size={0.75} />
              ) : (
                <ChevronDownIcon size={0.75} />
              )}
            </Button>
          </FlexLayout>
          <Text
            styleAs='label'
            color='primary'
            style={{
              margin: 0,
              lineHeight: 1.1,
            }}
          >
            {data.description}
          </Text>
          {!isExpanded &&
            data.parameters &&
            Object.keys(data.parameters).length > 0 && (
              <div
                style={{
                  marginTop: "6px",
                  fontSize: "9px",
                  color: "#9ca3af",
                  borderTop: "1px solid #f3f4f6",
                  paddingTop: "4px",
                }}
              >
                {Object.keys(data.parameters).length} parameter
                {Object.keys(data.parameters).length !== 1 ? "s" : ""}
              </div>
            )}

          {isExpanded && (
            <div
              style={{
                marginTop: "12px",
                paddingTop: "12px",
                width: "100%",
                borderTop: "1px solid #e5e7eb",
                fontSize: "10px",
                animation: "fadeInSlideDown 0.3s ease-in-out",
                transformOrigin: "top",
              }}
            >
              <StackLayout gap={2} align="start" style={{ width: "100%" }}>
                <FormField>
                  <FormFieldLabel>Name:</FormFieldLabel>
                  <FormField >
                    <Input
                      variant='secondary'
                      value={formData.name || ""}
                      onChange={(e) =>
                        handleInputChange("name", e.target.value)
                      }
                    />
                  </FormField>
                </FormField>
                <FormField>
                  <FormFieldLabel>Description:</FormFieldLabel>
                  <FormField >
                    <Input
                      variant='secondary'
                      value={formData.description || ""}
                      onChange={(e) =>
                        handleInputChange("description", e.target.value)
                      }
                    />
                  </FormField>
                </FormField>
              </StackLayout>
            </div>
          )}
        </StackLayout>
      </Card >

      <Handle
        type="source"
        position={Position.Right}
        style={{
          position: "absolute",
          right: "-6px",
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 10,
          background: "#f59e0b",
        }}
      />
    </StackLayout >
  );
};

export default React.memo(ToolNode);