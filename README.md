# Cosmic Unity — Sneaker Colourway Selector

**Live Demo:** [cosmic-unity.onrender.com](https://cosmic-unity.onrender.com)

Personal concept project, not affiliated with Nike.

An interactive sneaker colourway selector web app built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

![Cosmic Unity — Cosmic Dusk colourway](docs/screenshot-cosmic-dusk.png)

## Tech Stack

- **Frontend:** React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Build Tool:** Vite 8
- **Icons:** Lucide React
- **Deployment:** Render static site (`render.yaml`)

## Run Locally

**Prerequisites:** Node.js (v18+)

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Type-check:
   ```bash
   npm run lint
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Deploy on Render

This repository includes a `render.yaml` Blueprint configured as a Render static site (`staticPublishPath: ./dist`) with `NPM_CONFIG_LEGACY_PEER_DEPS=true`. Connect this repository to Render as a Blueprint to deploy.

## License

This project is licensed under the [MIT License](LICENSE).
