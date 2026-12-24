import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import ConfigError from './components/ConfigError.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { missingSupabaseEnv } from './lib/supabase.js'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {missingSupabaseEnv.length > 0 ? (
      <ConfigError missing={missingSupabaseEnv} />
    ) : (
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    )}
  </StrictMode>,
)
