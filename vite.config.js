import { defineConfig } from 'vite';

// Caminhos relativos: o build funciona em qualquer subpasta, como
// usuario.github.io/floresta/, sem depender do nome da conta ou do repositório.
export default defineConfig({
  base: './',
});
