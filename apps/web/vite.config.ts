import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/*.png"],
      manifest: {
        name: "MIZAN · 多边互易 RWA 结算",
        short_name: "MIZAN",
        description: "Global Multi-Lateral B2B Exchange & On-Chain RWA Settlement",
        theme_color: "#0B3D2E",
        background_color: "#07120E",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }
        ]
      }
    })
  ],
  server: { port: 5173, host: true }
});
