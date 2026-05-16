import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import AppProvider from './context/AppProvider'
import './index.css'
import App from './App.jsx'
import './config/global'
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
     <AppProvider>
      <App />
     </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)
