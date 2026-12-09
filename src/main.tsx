import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// self-hosted: three faces, no external font requests
import '@fontsource-variable/outfit'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'

import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
