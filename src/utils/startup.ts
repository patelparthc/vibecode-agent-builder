// Startup utilities for the Agentic System Flow Builder
export const initializeApp = () => {
  console.log('🚀 Initializing Agentic System Flow Builder...');
  
  // Check for required features
  const checks = {
    localStorage: typeof Storage !== 'undefined',
    dragAndDrop: 'draggable' in document.createElement('div'),
    fileApi: typeof FileReader !== 'undefined'
  };

  console.log('Feature checks:', checks);
  
  // Initialize any required polyfills or setup
  if (!checks.localStorage) {
    console.warn('⚠️  localStorage not available - persistence disabled');
  }
  
  if (!checks.dragAndDrop) {
    console.warn('⚠️  Drag and drop not supported');
  }
  
  if (!checks.fileApi) {
    console.warn('⚠️  File API not supported - import/export disabled');
  }
  
  console.log('✅ App initialization complete');
  return checks;
};

export const logWelcomeMessage = () => {
  console.log(`
🤖 Agentic System Flow Builder
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Features:
• 🎯 Drag-and-Drop Interface
• ⚙️ Form-Based Configuration  
• 🔗 Smart Connection Validation
• 💾 Save/Load Flows
• 🎨 Professional UI with Salt Design System

Instructions:
1. Browse components in the left sidebar
2. Drag them onto the canvas
3. Click nodes to configure properties
4. Connect nodes by dragging between handles
5. Use toolbar to save/load your flows

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
};

export default { initializeApp, logWelcomeMessage };