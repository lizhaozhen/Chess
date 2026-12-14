import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './themes.css';
import './kidThemes.css';
import './index.css';
import './effects.css';

const root = document.getElementById('root');
if (!root) throw new Error('The page is missing <div id="root">');

createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
