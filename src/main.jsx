import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './design/tokens.css'
import './styles.css'
import { applyTheme, getInitialTheme } from './design/theme.js'

applyTheme(document.documentElement, getInitialTheme())

createRoot(document.getElementById('root')).render(<App />)
