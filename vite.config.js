import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite subir el build a cualquier carpeta (GitHub Pages o cPanel)
export default defineConfig({ plugins: [react()], base: './' });
