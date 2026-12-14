import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles/index.css';
import { keepPageStill, lockPageScroll, lockPageZoom, protectGameAssets } from './ui/lockPageScroll';

lockPageScroll();
lockPageZoom();
keepPageStill();
protectGameAssets();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
