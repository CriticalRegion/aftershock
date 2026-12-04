import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { RollCallProvider } from '@/lib/agent/RollCall'
import { AgentDevPanel } from '@/lib/agent/AgentDevPanel'

// The agent test panel only shows with ?agent in the URL.
const showAgentPanel = new URLSearchParams(window.location.search).has('agent')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RollCallProvider>
      <App />
      {showAgentPanel && <AgentDevPanel />}
    </RollCallProvider>
  </StrictMode>,
)
