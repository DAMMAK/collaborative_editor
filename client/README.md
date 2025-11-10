# Cadmus Collaborative Editor - Client

The frontend client for the Cadmus Collaborative Editor, built with React, TypeScript, and TipTap.

## Features

- Real-time collaborative rich text editing
- WebSocket-based communication with server
- Responsive UI with Tailwind CSS
- Toolbar with text formatting options
- Status bar with connection information
- Rulers for better text alignment
- Word counter
- Error handling and display

## Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Development Server

```bash
npm run dev
```

The client will start on http://localhost:5173 by default.

Note: The client expects the server to be running on http://localhost:4000.

## Project Structure

```
src/
├── components/
│   ├── editor/      # Editor components (toolbar, status bar, etc.)
│   ├── layout/      # Layout components
│   └── ui/          # Reusable UI components
├── hooks/           # Custom React hooks
├── lib/             # Utility functions and API clients
├── App.tsx          # Main App component
├── main.tsx         # Entry point
└── index.css        # Global styles
```

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run preview` - Preview the production build
- `npm run lint` - Run ESLint

## How It Works

### Editor Components

- [CollaborativeEditor.tsx](./src/components/editor/CollaborativeEditor.tsx): Main editor component with collaboration features
- [EditorToolbar.tsx](./src/components/editor/EditorToolbar.tsx): Toolbar with formatting options
- [EditorStatusBar.tsx](./src/components/editor/EditorStatusBar.tsx): Status bar showing connection info
- [EditorRuler.tsx](./src/components/editor/EditorRuler.tsx): Horizontal ruler
- [VerticalRuler.tsx](./src/components/editor/VerticalRuler.tsx): Vertical ruler
- [ErrorBanner.tsx](./src/components/editor/ErrorBanner.tsx): Error display component

### Core Libraries

- [TipTap](https://tiptap.dev/): Headless wrapper around ProseMirror for rich text editing
- [React](https://reactjs.org/): UI library
- [Tailwind CSS](https://tailwindcss.com/): Utility-first CSS framework

### Collaboration Logic

- [CollaborationManager.ts](./src/lib/collaboration.ts): Manages collaboration logic, WebSocket connection, and step synchronization
- [WebSocketClient.ts](./src/lib/websocket.ts): Handles WebSocket communication
- [api.ts](./src/lib/api.ts): REST API client for document operations

### Collaboration Flow

1. When the editor loads, it fetches all steps since version 0
2. As users make edits, steps are queued and sent to the server periodically
3. The client receives new steps via WebSocket and applies them to the editor
4. Connection status is displayed in the toolbar

### Client ID

Each client is assigned a unique ID stored in localStorage to persist across page refreshes.

## Customization

### Styling

The client uses Tailwind CSS for styling. You can customize the look and feel by modifying:

- [tailwind.config.js](./tailwind.config.js): Tailwind configuration
- [index.css](./src/index.css): Global styles
- [editor.css](./src/components/editor/editor.css): Editor-specific styles

### Editor Extensions

The editor uses TipTap extensions for functionality. You can add or modify extensions in:

- [CollaborativeEditor.tsx](./src/components/editor/CollaborativeEditor.tsx): Main editor configuration

## Development

### Component Architecture

The editor is broken down into reusable components:

- Layout components provide the overall structure
- Editor components handle specific editor functionality
- UI components are generic reusable elements

### Hooks

Custom hooks provide reusable logic:

- [useDebounce.ts](./src/hooks/useDebounce.ts): Debounce function calls
- [useLocalStorage.ts](./src/hooks/useLocalStorage.ts): Sync state with localStorage

### API Client

The API client ([api.ts](./src/lib/api.ts)) handles communication with the server:

- `getEvents()`: Fetch steps since a specific version
- `pushEvents()`: Push new steps to the server

### WebSocket Client

The WebSocket client ([websocket.ts](./src/lib/websocket.ts)) handles real-time communication:

- Connection management
- Message handling
- Reconnection logic

## Environment Variables

The client uses Vite's environment variable system. You can create a `.env` file in the client directory:

```env
VITE_API_URL=http://localhost:4000
```

The client is configured to proxy API requests to the server during development in [vite.config.ts](./vite.config.ts).

## Building for Production

To create a production build:

```bash
npm run build
```

The build output will be in the `dist` directory.

To preview the production build:

```bash
npm run preview
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

[MIT License](../../LICENSE)