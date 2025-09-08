import React from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import AgenticSystemFlow from './components/AgenticSystemFlow';
import SidebarPanel from './components/SidebarPanel';
import { initializeApp, logWelcomeMessage } from './utils/startup';
import './App.css';
import { SaltProvider } from '@salt-ds/core';

function App() {
  React.useEffect(() => {
    initializeApp();
    logWelcomeMessage();
  }, []);

  return (
    <div className="App" style={{ height: "100vh", width: "100vw" }}>
      <SaltProvider theme="light" mode="light">
        <PanelGroup direction="horizontal">
          <Panel defaultSize={25} minSize={20} maxSize={45}>
            <SidebarPanel />
          </Panel>
          <PanelResizeHandle
            className="resize-handle-salt-border-right"
            style={{
              width: "1px",
              backgroundColor: "var(--salt-separable-secondary-borderColor)",
              cursor: "col-resize",
            }}
          />
          <Panel defaultSize={75} minSize={55}>
            <AgenticSystemFlow />
          </Panel>
        </PanelGroup>
      </SaltProvider>
    </div>
  );
}

export default App;