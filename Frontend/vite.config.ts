import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    //  Output to "dist" folder
    outDir: 'dist',
    
    // Disable CSS splitting so styles are easier to manage
    // (This helps keep your SDK simple: 1 JS file, 1 CSS file)
    cssCodeSplit: false, 

    // Force specific filenames (No random hashes)
    rollupOptions: {
      output: {
        entryFileNames: 'chatbot.js',
        assetFileNames: (assetInfo) => {
          // Rename the style file to chatbot.css
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'chatbot.css';
          }
          return 'assets/[name][extname]';
        },
      },
    },
  },
})