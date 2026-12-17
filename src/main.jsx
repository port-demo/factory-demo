import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { getStorage, readTheme, applyTheme } from './design/theme.js'
import './design/tokens.css'
import './styles.css'

// Apply the saved theme before the first render, so there is no flash of the wrong theme.
applyTheme(document.documentElement, readTheme(getStorage()))

createRoot(document.getElementById('root')).render(<App />)
