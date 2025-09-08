import React, { useState } from 'react';
import { Card, Input, FormField, AccordionGroup, Text, H3, H4, Divider } from '@salt-ds/core';
import { SearchIcon, SparkleSolidIcon, DatabaseIcon, SettingsIcon, PlayIcon, ChevronDownIcon, ChevronUpIcon, WorkflowIcon } from '@salt-ds/icons';
import { componentCatalog, useFlowStore } from '../store/flowStore';
import { ComponentItem } from '../types/flow';

const SidebarPanel: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections, setExpandedSections] = useState<string[]>(['newAgents', 'agents', 'models', 'tools']);
  const { setDraggedItem } = useFlowStore();

  // Define the agent types for the New Agents section
  const agentTypes = [
    {
      id: 'llm',
      name: 'LLM Agent',
      icon: <SparkleSolidIcon size={1} style={{ color: '#3b82f6' }} />,
      description: 'Large Language Model agent for text processing'
    },
    {
      id: 'sequential',
      name: 'Sequential Workflow',
      icon: <WorkflowIcon size={1} style={{ color: '#3b82f6' }} />,
      description: 'Execute agents in sequence'
    },
    {
      id: 'parallel',
      name: 'Parallel Workflow',
      icon: <PlayIcon size={1} style={{ color: '#3b82f6' }} />,
      description: 'Execute agents in parallel'
    },
    {
      id: 'loop',
      name: 'Loop Workflow',
      icon: <SettingsIcon size={1} style={{ color: '#3b82f6' }} />,
      description: 'Execute agents in a loop'
    },
  ];

  const filteredCatalog = React.useMemo(() => {
    if (!searchTerm) return componentCatalog;

    const filtered: Record<string, ComponentItem[]> = {};
    Object.entries(componentCatalog).forEach(([category, items]) => {
      const filteredItems = items.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (filteredItems.length > 0) {
        filtered[category] = filteredItems;
      }
    });
    return filtered;
  }, [searchTerm]);

  const filteredAgentTypes = React.useMemo(() => {
    if (!searchTerm) return agentTypes;

    return agentTypes.filter(
      (agent) =>
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const onDragStart = (event: React.DragEvent, item: ComponentItem) => {
    const dragData = {
      type: item.type,
      category: item.category,
      data: {
        name: item.name,
        description: item.description,
        ...item.defaultConfig,
      },
    };

    // Set both store state and dataTransfer for compatibility
    setDraggedItem(dragData);
    event.dataTransfer.setData('application/reactflow', JSON.stringify(dragData));
    event.dataTransfer.effectAllowed = 'move';

    console.log('Drag started for:', item.name, dragData);
  };

  const onAgentDragStart = (event: React.DragEvent, agentType: any) => {
    const dragData = {
      type: 'agent',
      category: 'agents',
      data: {
        name: agentType.name,
        description: agentType.description,
        type: agentType.id,
      },
    };

    // Set both store state and dataTransfer for compatibility
    setDraggedItem(dragData);
    event.dataTransfer.setData('application/reactflow', JSON.stringify(dragData));
    event.dataTransfer.effectAllowed = 'move';

    console.log('Agent drag started for:', agentType.name, dragData);
  };

  const handleSectionToggle = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const getCategoryTitle = (category: string) => {
    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  const getCategoryIcon = (category: string) => {
    const iconStyle = {
      agents: { icon: <SparkleSolidIcon size={1} />, color: '#3b82f6' }, // Blue
      models: { icon: <DatabaseIcon size={1} />, color: '#10b981' }, // Green  
      tools: { icon: <SettingsIcon size={1} />, color: '#f59e0b' }, // Yellow
      default: { icon: <DatabaseIcon size={1} />, color: '#6b7280' }
    };

    const style = iconStyle[category] || iconStyle.default;
    return (
      <span style={{ color: style.color }}>
        {style.icon}
      </span>
    );
  };

  return (
    <div className="sidebar-panel" style={{
      width: '100%',
      height: '100vh',
      backgroundColor: 'var(--salt-container-primary-background)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '4px',
        backgroundColor: 'var(--salt-container-primary-background)',
        borderBottom: '1px solid var(--salt-separable-secondary-borderColor)'
      }}>
        <H3 style={{
          margin: '4px 4px 8px 4px',
          color: 'var(--salt-content-primary-foreground)',
          fontWeight: 'var(--salt-text-fontWeight-strong)'
        }}>
          Component Library
        </H3>
        <div style={{ padding: '4px' }}>
          <FormField>
            <Input
              variant="secondary"
              startAdornment={<SearchIcon />}
              placeholder="Search components..."
              value={searchTerm}
              onChange={(event) => setSearchTerm((event.target as HTMLInputElement).value)}
            />
          </FormField>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '4px' }}>
        <AccordionGroup>
          {/* New Agents Section */}
          {(!searchTerm || filteredAgentTypes.length > 0) && (
            <React.Fragment>
              {/* New Agents Section Header */}
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px',
                  backgroundColor: 'var(--salt-container-secondary-background)',
                  borderRadius: '2px',
                  marginBottom: '4px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  border: 'none',
                  width: '100%',
                  textAlign: 'left'
                }}
                onClick={() => handleSectionToggle('newAgents')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSectionToggle('newAgents');
                  }
                }}
              >
                <H4 style={{
                  margin: '0',
                  color: 'var(--salt-content-primary-foreground)',
                  fontSize: 'var(--salt-text-fontSize)',
                  fontWeight: 'var(--salt-text-fontWeight-strong)',
                  flex: 1
                }}>
                  New Agents
                </H4>
                <div style={{
                  fontSize: '11px',
                  color: 'var(--salt-content-secondary-foreground)',
                  backgroundColor: 'var(--salt-accent-tertiary-background)',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  fontWeight: '500',
                  marginRight: '8px'
                }}>
                  {filteredAgentTypes.length}
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--salt-content-secondary-foreground)'
                }}>
                  {expandedSections.includes('newAgents') ?
                    <ChevronUpIcon size={0.75} /> :
                    <ChevronDownIcon size={0.75} />
                  }
                </div>
              </button>

              {/* New Agents Content */}
              {expandedSections.includes('newAgents') && (
                <div style={{ padding: '4px 0' }}>
                  {filteredAgentTypes.map((agentType) => (
                    <Card
                      key={agentType.id}
                      draggable
                      onDragStart={(event) => onAgentDragStart(event, agentType)}
                      style={{
                        padding: '4px',
                        margin: '4px 0',
                        cursor: 'grab',
                        backgroundColor: 'var(--salt-container-primary-background)',
                        border: 'none',
                        borderRadius: 'var(--salt-corner-weaker)',
                        transition: 'background-color 0.15s ease',
                        boxShadow: 'none'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-container-secondary-background)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-container-primary-background)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '4px',
                        paddingLeft: '8px'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          {agentType.icon}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Text style={{
                            fontWeight: 'var(--salt-text-fontWeight-strong)',
                            fontSize: 'var(--salt-text-fontSize)',
                            color: 'var(--salt-content-primary-foreground)',
                            display: 'block',
                            marginBottom: '2px'
                          }}>
                            {agentType.name}
                          </Text>
                          <Text style={{
                            fontSize: 'var(--salt-text-fontSize-small)',
                            color: 'var(--salt-content-secondary-foreground)',
                            lineHeight: 1.3,
                            display: 'block'
                          }}>
                            {agentType.description}
                          </Text>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Divider after New Agents section */}
              <Divider variant="tertiary" style={{
                margin: '8px 0'
              }} />
            </React.Fragment>
          )}

          {Object.entries(filteredCatalog).map(([category, items], index) => (
            <React.Fragment key={category}>
              {index > 0 && (
                <Divider variant="tertiary" style={{
                  margin: '8px'
                }} />
              )}

              {/* Section Header with Expand/Collapse */}
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px',
                  backgroundColor: 'var(--salt-container-secondary-background)',
                  borderRadius: '2px',
                  marginBottom: '4px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  border: 'none',
                  width: '100%',
                  textAlign: 'left'
                }}
                onClick={() => handleSectionToggle(category)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSectionToggle(category);
                  }
                }}
              >
                <H4 style={{
                  margin: '0',
                  color: 'var(--salt-content-primary-foreground)',
                  fontSize: 'var(--salt-text-fontSize)',
                  fontWeight: 'var(--salt-text-fontWeight-strong)',
                  flex: 1
                }}>
                  {getCategoryTitle(category)}
                </H4>
                <div style={{
                  fontSize: '11px',
                  color: 'var(--salt-content-secondary-foreground)',
                  backgroundColor: 'var(--salt-accent-tertiary-background)',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  fontWeight: '500',
                  marginRight: '8px'
                }}>
                  {items.length}
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--salt-content-secondary-foreground)'
                }}>
                  {expandedSections.includes(category) ?
                    <ChevronUpIcon size={0.75} /> :
                    <ChevronDownIcon size={0.75} />
                  }
                </div>
              </button>

              {/* Collapsible Content */}
              {expandedSections.includes(category) && (
                <div style={{ padding: '4px 0' }}>
                  {items.map((item) => (
                    <Card
                      key={item.id}
                      draggable
                      onDragStart={(event) => onDragStart(event, item)}
                      style={{
                        padding: '4px',
                        margin: '4px 0',
                        cursor: 'grab',
                        backgroundColor: 'var(--salt-container-primary-background)',
                        border: 'none',
                        borderRadius: 'var(--salt-corner-weaker)',
                        transition: 'background-color 0.15s ease',
                        boxShadow: 'none'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-container-secondary-background)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--salt-container-primary-background)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '4px',
                        paddingLeft: '8px'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          {getCategoryIcon(category)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Text style={{
                            fontWeight: 'var(--salt-text-fontWeight-strong)',
                            fontSize: 'var(--salt-text-fontSize)',
                            color: 'var(--salt-content-primary-foreground)',
                            display: 'block',
                            marginBottom: '2px'
                          }}>
                            {item.name}
                          </Text>
                          <Text style={{
                            fontSize: 'var(--salt-text-fontSize-small)',
                            color: 'var(--salt-content-secondary-foreground)',
                            lineHeight: 1.3,
                            display: 'block'
                          }}>
                            {item.description}
                          </Text>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
        </AccordionGroup>

        {Object.keys(filteredCatalog).length === 0 && filteredAgentTypes.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '32px 4px',
            color: 'var(--salt-content-secondary-foreground)'
          }}>
            <div style={{
              fontSize: '24px',
              marginBottom: '8px',
              color: 'var(--salt-accent-primary-foreground)'
            }}>
              <SearchIcon size={2} />
            </div>

            <Text style={{
              color: 'var(--salt-content-primary-foreground)',
              fontWeight: 'var(--salt-text-fontWeight-strong)',
              marginBottom: '4px',
              display: 'block'
            }}>
              No components found
            </Text>
            <Text style={{
              fontSize: 'var(--salt-text-fontSize-small)',
              color: 'var(--salt-content-secondary-foreground)'
            }}>
              Try a different search term
            </Text>
          </div>
        )}
      </div>

      <div style={{
        padding: '12px',
        borderTop: '1px solid var(--salt-separable-secondary-borderColor)',
        backgroundColor: 'var(--salt-container-secondary-background)'
      }}>
        <Text style={{
          fontSize: 'var(--salt-text-fontSize-small)',
          color: 'var(--salt-content-secondary-foreground)',
          textAlign: 'center',
          display: 'block',
          fontStyle: 'italic'
        }}>
          Drag components to the canvas to create your flow
        </Text>
      </div>
    </div>
  );
};

export default SidebarPanel;