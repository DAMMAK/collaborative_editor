# Cadmus Collaborative Editor - Server

The backend server for the Cadmus Collaborative Editor, built with Node.js, Express, and PostgreSQL.

## Features

- REST API for document operations
- WebSocket server for real-time collaboration
- PostgreSQL database integration
- Operational Transformation for conflict resolution
- Request validation and rate limiting
- Comprehensive logging

## Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)
- PostgreSQL (v12 or higher) or Docker

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the server directory with the following variables:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=collaborative_editor
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
PORT=4000
NODE_ENV=development
```

### 3. Start the Database

You can use the project's Docker Compose file to start PostgreSQL:

```bash
# From the root directory
docker-compose up -d
```

Or set up your own PostgreSQL instance and create the database:

```sql
CREATE DATABASE collaborative_editor;
```

### 4. Set Up the Database Schema

```bash
npm run db:setup
```

This creates the necessary tables:
- `documents`: Stores document metadata
- `document_steps`: Stores operational transformation steps

### 5. Start the Development Server

```bash
npm run dev
```

The server will start on http://localhost:4000 by default.

## Project Structure

```
src/
├── config/          # Configuration files
├── database/        # Database connection and pooling
├── middleware/      # Express middleware
├── repositories/    # Data access layer
├── routes/          # API route definitions
├── scripts/         # Database setup and reset scripts
├── services/        # Business logic
├── types/           # TypeScript types
└── server.ts        # Main server entry point
```

## API Endpoints

### Document Operations

- `GET /api/collab/events?version=:version` - Get steps since a specific version
- `POST /api/collab/events` - Push new steps to the document
- `GET /api/collab/stats` - Get document statistics
- `GET /api/collab/health` - Health check endpoint

### WebSocket

- `ws://localhost:4000/ws` - WebSocket endpoint for real-time updates

## Available Scripts

- `npm run dev` - Start the development server with hot reloading
- `npm run build` - Compile TypeScript to JavaScript
- `npm run start` - Start the production server
- `npm run db:setup` - Set up the database schema
- `npm run db:reset` - Reset the database

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_HOST | PostgreSQL host | localhost |
| DATABASE_PORT | PostgreSQL port | 5432 |
| DATABASE_NAME | Database name | collaborative_editor |
| DATABASE_USER | Database user | postgres |
| DATABASE_PASSWORD | Database password | postgres |
| PORT | Server port | 4000 |
| NODE_ENV | Environment (development/production) | development |

## How It Works

### Operational Transformation

The server implements Operational Transformation (OT) to handle concurrent edits from multiple clients:

1. Each client edit is converted to a series of steps
2. Steps are sent to the server with the client's last known version
3. The server validates the version and applies the steps if valid
4. New steps are broadcast to all connected clients via WebSocket

### Database Schema

- `documents`: Stores document metadata including current version
- `document_steps`: Stores each edit step with version numbers for OT

### WebSocket Communication

The server uses WebSockets to provide real-time updates to connected clients:
- New steps are broadcast to all clients except the sender
- Connection health is monitored with ping/pong messages
- Graceful handling of client disconnections

## Logging

The server uses a custom logger with different log levels:
- DEBUG: Detailed debugging information
- INFO: General information about server operations
- WARN: Warning messages
- ERROR: Error conditions

Log level can be controlled through the NODE_ENV variable:
- Development: All levels including DEBUG
- Production: INFO level and above

## Error Handling

The server implements comprehensive error handling:
- Custom AppError class for operational errors
- Global error handler middleware
- Request validation middleware
- Rate limiting middleware

## Rate Limiting

The server implements rate limiting to prevent abuse:
- 100 requests per minute per client for step pushing
- Configurable through middleware

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

[MIT License](../../LICENSE)