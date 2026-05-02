# TaxGenie India Frontend

A modern, cyberpunk-themed tax advisory dashboard built with React + Vite + Tailwind CSS.

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Development Mode
```bash
npm run dev
```

The app will start on [http://localhost:3000](http://localhost:3000).

## 🛠️ Tech Stack
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS v4
- **State**: Zustand
- **HTTP Client**: Axios

## 📁 Architecture
- `src/components`: UI components (Sidebar, Message, etc.)
- `src/store`: Global state management via Zustand.
- `src/services`: API abstraction layer.
- `src/styles`: Global CSS and Tailwind theme.
- `src/App.jsx`: Core application logic and chat orchestration.

## ⚡ Features
- **Deterministic UI**: Real-time profile updates in the sidebar as you chat.
- **Cyberpunk Aesthetic**: Dark theme, neon accents, and scanline effects.
- **Auto-Calculations**: Automatically switches to "Results" tab when the tax profile is complete.
- **Mobile Responsive**: Flex-based layout for various screen sizes.
