import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ root: 'app', base: './', plugins: [react()], publicDir: false, build: {outDir: '../site',emptyOutDir:false,assetsDir:'assets',target:'es2022'} });
