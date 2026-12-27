import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './ui/App.tsx'
import { applyTheme } from './ui/applyTheme'
import { themeStore } from './ui/composition'

// Antes de pintar nada, para que la app no aparezca un instante con otro tema
applyTheme(themeStore.load())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
