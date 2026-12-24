import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './app/styles/index.css'
import App from './App.tsx'
import { QueryProvider } from './app/providers/QueryProvider.tsx'
import { SocketProvider } from './app/providers/SocketProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <SocketProvider>
        <App />
      </SocketProvider>
    </QueryProvider>
  </StrictMode>,
)
