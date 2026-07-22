import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ListadoProvider } from './context/ListadoContext.jsx'
import { FiadoProvider } from './context/FiadoContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ListadoProvider>
      <FiadoProvider>
        <App />
      </FiadoProvider>
    </ListadoProvider>
  </StrictMode>,
)
