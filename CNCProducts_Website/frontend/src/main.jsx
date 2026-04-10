import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import themeTokens from '../theme/tokens';

const rootStyle = document.documentElement.style;
rootStyle.setProperty('--theme-ink', themeTokens.colors.ink);
rootStyle.setProperty('--theme-steel', themeTokens.colors.steel);
rootStyle.setProperty('--theme-mist', themeTokens.colors.mist);
rootStyle.setProperty('--theme-sand', themeTokens.colors.sand);
rootStyle.setProperty('--theme-ember', themeTokens.colors.ember);
rootStyle.setProperty('--theme-panel', themeTokens.colors.panel);
rootStyle.setProperty('--theme-line', themeTokens.colors.line);
rootStyle.setProperty('--theme-font-display', `'${themeTokens.fonts.display}', sans-serif`);
rootStyle.setProperty('--theme-font-body', `'${themeTokens.fonts.body}', sans-serif`);
rootStyle.setProperty('--theme-shadow-card', themeTokens.shadows.card);
rootStyle.setProperty('--theme-shadow-reading', themeTokens.shadows.reading);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
