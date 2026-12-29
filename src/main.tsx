import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { applyTheme } from './shared/hooks/useTheme'
import './shared/styles/reset.css'
import './shared/styles/tokens.css'
import './shared/styles/global.css'

applyTheme()

const root = document.getElementById('root')
if (!root) throw new Error('Falta #root en index.html')
createRoot(root).render(<StrictMode><App /></StrictMode>)
