import { defineConfig } from 'vite';

export default defineConfig({
  // Relative stier, så bygget virker både på GitHub Pages (/SparkWright/) og andre steder.
  base: './',
  build: {
    target: 'es2020',
  },
});
