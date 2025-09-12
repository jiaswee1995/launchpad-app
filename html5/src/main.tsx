// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// ✅ 自动注册（因为 injectRegister: 'auto' 已配置）
// ✅ 注册 service worker（放在 main.tsx 顶部或 ReactDOM 之前）
if ('serviceWorker' in navigator) {
    let refreshing = false;

    navigator.serviceWorker.addEventListener('message', event => {
        if (event.data?.type === 'SW_UPDATED' && !refreshing) {
            refreshing = true;
            window.location.reload();
        }
    });

    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js?v=20240520')
            .then(reg => console.log('[SW] Registered!', reg))
            .catch(err => console.error('[SW] Registration failed:', err));
    });
}

// ✅ 仅限 PWA 或移动端使用
const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true;

const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);

if (!isStandalone && !isMobile) {
    window.location.href = '/not-allowed.html';
} else {
    ReactDOM.createRoot(document.getElementById('root')!).render(
        <React.StrictMode>
            <App/>
        </React.StrictMode>
    );
}
