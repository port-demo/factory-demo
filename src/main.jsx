import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './design/tokens.css'
import './styles.css'
import { getInitialTheme, applyTheme } from './services/theme/index.js'

// Apply before the first render, so a dark theme never flashes light.
applyTheme(getInitialTheme())

createRoot(document.getElementById('root')).render(<App />)
