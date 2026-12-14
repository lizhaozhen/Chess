import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './themes.css';
import './kidThemes.css';
import './index.css';
import './effects.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
