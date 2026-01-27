import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/dashboard.css';                          // puede ser '@/App' si prefieres

import { GoogleOAuthProvider } from '@react-oauth/google';

// Client ID provided by the user
const GOOGLE_CLIENT_ID = '331965786837-nq3ke2h4t2domh3ddd42elvqpmgerlbc.apps.googleusercontent.com';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>
)
