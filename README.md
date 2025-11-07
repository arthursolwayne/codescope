# CodeScope

A self-hosted web application for exploring your codebase visually with AI analysis powered by Claude Code CLI.

## Features

- **Visual Code Exploration**: Interactive graph visualization of your codebase
- **AI-Powered Analysis**: Chat with Claude Code to understand code structure and dependencies
- **Progressive Discovery**: Click to expand and explore deeper into your code
- **Multiple Visualizations**: Dependency graphs, call graphs, architecture maps, complexity heatmaps
- **Semantic Zoom**: Different levels of detail from architecture overview to function-level view
- **Smart Caching**: Fast responses with Redis-backed caching
- **Dark/Light Themes**: Minimalist design with theme toggle
- **Real-time Streaming**: Server-Sent Events for responsive analysis

## Architecture

### Frontend
- React + TypeScript
- React Flow (graph visualization)
- Zustand (state management)
- Tailwind CSS (styling)
- Framer Motion (animations)

### Backend
- Node.js + Fastify
- Claude Code CLI integration (headless mode)
- Redis (caching)
- Server-Sent Events (streaming)

## Quick Start

### Prerequisites
- Node.js >= 18
- npm >= 9
- Redis (optional, for caching)
- Claude Code CLI installed and authenticated

### Installation

```bash
# Install all dependencies
npm run install:all

# Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your settings
```

### Development

```bash
# Start both frontend and backend in dev mode
npm run dev

# Or start individually
npm run dev:frontend  # Frontend at http://localhost:5173
npm run dev:backend   # Backend at http://localhost:3001
```

### Production

```bash
# Build
npm run build

# Start production server
npm start
```

## Configuration

### Backend (.env)

```bash
# Path to the codebase you want to analyze
REPO_PATH=/path/to/your/codebase

# Server configuration
PORT=3001
HOST=0.0.0.0

# Redis (optional)
REDIS_URL=redis://localhost:6379
REDIS_ENABLED=true

# Cache settings
CACHE_TTL=3600

# Claude Code CLI path (if not in PATH)
CLAUDE_CLI_PATH=claude
```

### Frontend (.env.local)

```bash
VITE_API_URL=http://localhost:3001
```

## Usage

1. Open CodeScope in your browser (default: http://localhost:5173)
2. Try example queries:
   - "Show me the overall architecture"
   - "Where is authentication handled?"
   - "What are the most complex files?"
3. Click nodes to expand and explore dependencies
4. Right-click nodes for context menu with more options
5. Use visualization mode toggles to switch between views

## Docker Deployment

```bash
docker-compose up -d
```

See `docker-compose.yml` for configuration.

## Project Structure

```
codescope/
├── frontend/          # React application
│   ├── src/
│   │   ├── components/
│   │   │   └── codescope/
│   │   ├── stores/
│   │   ├── services/
│   │   ├── lib/
│   │   └── pages/
│   └── ...
├── backend/           # Fastify API server
│   ├── src/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── cache/
│   │   └── utils/
│   └── ...
└── ...
```

## License

MIT
