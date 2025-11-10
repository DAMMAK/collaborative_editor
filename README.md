# Collaborative Editor

A real-time collaborative code/text editor inspired by tools like Google Docs, built with React, TypeScript, Node.js, and PostgreSQL.

## Features

- Real-time collaborative editing using Operational Transformation
- Rich text editing powered by TipTap (ProseMirror-based)
- WebSocket-based real-time communication
- PostgreSQL backend for document persistence
- Responsive UI with Tailwind CSS
- Client-side offline support with automatic synchronization

## Application Screenshot

![Collaborative Editor](screenshots/img.png)

## Architecture Overview

The application consists of two main components:

1. **Client** (`/client`): A React-based frontend using TipTap for rich text editing
2. **Server** (`/server`): A Node.js/Express backend with WebSocket support for real-time collaboration

## Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher) 
- Docker and Docker Compose (for PostgreSQL database)
- PostgreSQL (if not using Docker)

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/DAMMAK/collaborative_editor.git
cd collaborative-editor
```

### 2. Install Dependencies

```bash
npm run install:all
```

This command installs dependencies for both the client and server workspaces.

### 3. Start the Database

The application requires a PostgreSQL database. You can start it using Docker Compose:

```bash
docker-compose up -d
```

This will start:
- PostgreSQL database on port 5432
- PgAdmin (optional) on port 5050

### 4. Set Up the Database Schema

```bash
npm run db:setup --workspace=server
```

This creates the necessary tables in the database:
- `documents`: Stores document metadata
- `document_steps`: Stores operational transformation steps for collaborative editing

### 5. Start the Development Servers

```bash
npm run dev
```

This command starts both the client and server in development mode using `concurrently`:
- Client runs on http://localhost:5173
- Server runs on http://localhost:4000

## Manual Setup (without Docker)

If you prefer to use your own PostgreSQL installation:

1. Create a PostgreSQL database:
   ```sql
   CREATE DATABASE collaborative_editor;
   ```

2. Update the database configuration in [server/src/config/database.ts](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/server/src/config/database.ts) with your database credentials.

3. Run the database setup script:
   ```bash
   npm run db:setup --workspace=server
   ```

4. Start the development servers:
   ```bash
   npm run dev
   ```

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utility functions and API clients
│   │   └── ...
│   └── ...
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Data access layer
│   │   ├── database/       # Database connection
│   │   └── ...
│   └── ...
├── docker-compose.yml      # Database services definition
└── start.sh                # Quick start script
```

## How It Works

### Client-Side

The client uses TipTap, a headless wrapper around ProseMirror, for rich text editing. Key components include:

- [CollaborativeEditor.tsx](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/client/src/components/editor/CollaborativeEditor.tsx): Main editor component with collaboration features
- [CollaborationManager.ts](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/client/src/lib/collaboration.ts): Manages collaboration logic, WebSocket connection, and step synchronization
- [WebSocketClient.ts](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/client/src/lib/websocket.ts): Handles WebSocket communication

### Server-Side

The server handles document persistence and real-time communication:

- [server.ts](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/server/src/server.ts): Main server entry point
- [collaboration.ts](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/server/src/routes/collaboration.ts): Collaboration API endpoints (/api/collab/events)
- [stepService.ts](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/server/src/services/stepService.ts): Business logic for managing document steps
- [websocketService.ts](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/server/src/services/websocketService.ts): WebSocket communication management

### Collaboration Protocol

1. When a client connects, it fetches all steps since version 0
2. As users make edits, steps are queued and sent to the server periodically
3. The server validates the version and applies the steps if valid
4. New steps are broadcast to all connected clients via WebSocket
5. Clients apply received steps to their local editor instance

## API Endpoints

### Document Operations

- `GET /api/collab/events?version=:version` - Get steps since a specific version
- `POST /api/collab/events` - Push new steps to the document
- `GET /api/collab/stats` - Get document statistics
- `GET /api/collab/health` - Health check endpoint

### WebSocket

- `ws://localhost:4000/ws` - WebSocket endpoint for real-time updates

## Available Scripts

### Root Level

- `npm run install:all` - Install dependencies for all workspaces
- `npm run dev` - Start both client and server in development mode
- `npm run dev:client` - Start only the client
- `npm run dev:server` - Start only the server
- `npm run build` - Build both client and server
- `npm run clean` - Remove all node_modules and build artifacts

### Client

- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run preview` - Preview the production build

### Server

- `npm run dev` - Start the development server with hot reloading
- `npm run build` - Compile TypeScript to JavaScript
- `npm run start` - Start the production server
- `npm run db:setup` - Set up the database schema
- `npm run db:reset` - Reset the database

## Environment Variables

### Server

Create a `.env` file in the [server/](file:///Users/damola.adekoya/playground/java-springboot/cadmus-test/collaborative-editor/server) directory:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=collaborative_editor
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
PORT=4000
NODE_ENV=development
```

## Troubleshooting

### Database Connection Issues

1. Ensure Docker is running and the PostgreSQL container is active:
   ```bash
   docker-compose ps
   ```

2. Check database connection:
   ```bash
   docker-compose exec postgres pg_isready
   ```

3. View database logs:
   ```bash
   docker-compose logs postgres
   ```

### Common Issues

1. **Port already in use**: Change the PORT in server environment variables
2. **Dependency installation failures**: Delete node_modules and package-lock.json files and reinstall
3. **WebSocket connection failures**: Ensure the server is running and accessible from the client

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

[MIT License](LICENSE)