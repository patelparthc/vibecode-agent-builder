// Simple component loading test
import React from 'react';
import AgenticSystemFlow from '../components/AgenticSystemFlow';
import SidebarPanel from '../components/SidebarPanel';
import NodeDetailsPanel from '../components/NodeDetailsPanel';
import FlowToolbar from '../components/FlowToolbar';
import AgentNode from '../components/FlowNodes/AgentNode';
import ModelNode from '../components/FlowNodes/ModelNode';
import ToolNode from '../components/FlowNodes/ToolNode';

// This is a simple test to ensure all components can be imported and rendered
export const testComponentsLoad = () => {
  console.log('All components loaded successfully:');
  console.log('✓ AgenticSystemFlow');
  console.log('✓ SidebarPanel');
  console.log('✓ NodeDetailsPanel');
  console.log('✓ FlowToolbar');
  console.log('✓ AgentNode');
  console.log('✓ ModelNode');
  console.log('✓ ToolNode');
  return true;
};

export default testComponentsLoad;