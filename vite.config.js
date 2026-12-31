import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
    plugins: [tailwindcss()],
    base: '/',
    build: {
        rollupOptions: {
            input: {
                index: resolve(__dirname, 'index.html'),
                embryologia: resolve(__dirname, 'pages/embryologia/index.html'),
                fyziologia: resolve(__dirname, 'pages/fyziologia/index.html'),
                materialy: resolve(__dirname, 'pages/materialy/index.html'),
                notFound: resolve(__dirname, '404.html'),
            },
        },
    },
})
