import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            filename: 'sw-[hash].js', // 🔥 解决缓存最彻底
            registerType: 'autoUpdate',
            injectRegister: 'auto',
            workbox: {
                cleanupOutdatedCaches: true,
                clientsClaim: true,
                skipWaiting: true, // 立即激活新 SW
            },
            devOptions: {
                enabled: true,
            },
            manifest: {
                name: 'Game Center',
                short_name: 'GameCenter',
                start_url: '/',
                display: 'standalone',
                background_color: '#ffffff',
                theme_color: '#1677ff',
                icons: [
                    {
                        src: 'pwa-192x192.png',
                        sizes: '192x192',
                        type: 'image/png',
                    },
                    {
                        src: 'pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png',
                    },
                ],
            },
        }),
    ],
});
