# CodeScope Quick Start Guide

This guide will help you get CodeScope up and running in minutes to visualize the dgt codebase.

## Prerequisites

Before starting, ensure you have:

- ✅ Node.js >= 18 installed
- ✅ npm >= 9 installed
- ✅ Claude Code CLI installed and authenticated (`claude --version` should work)
- ✅ Git installed (for git history features)

## Installation

### 1. Dependencies are Already Installed!

All dependencies have been installed using npm workspaces. The packages are located in `/home/user/codescope/node_modules`.

### 2. Environment Configuration

The environment files are already configured to point to the dgt repository:

- **Backend** (`/home/user/codescope/backend/.env`):
  - `REPO_PATH=/home/user/dgt` ← Points to dgt
  - `PORT=3001`
  - `CLAUDE_CLI_PATH=claude`

- **Frontend** (`/home/user/codescope/frontend/.env`):
  - `VITE_API_URL=http://localhost:3001`

No changes needed!

## Running CodeScope

### Option 1: Run Both (Recommended)

From the CodeScope root directory:

\`\`\`bash
cd /home/user/codescope
npm run dev
\`\`\`

This starts:
- Frontend on http://localhost:5173
- Backend on http://localhost:3001

### Option 2: Run Separately

**Terminal 1 - Backend:**
\`\`\`bash
cd /home/user/codescope
npm run dev:backend
\`\`\`

**Terminal 2 - Frontend:**
\`\`\`bash
cd /home/user/codescope
npm run dev:frontend
\`\`\`

## Using CodeScope with dgt

Once both servers are running:

1. Open your browser to **http://localhost:5173**

2. Try these queries to explore the dgt codebase:

   - **"Show me the overall architecture"**
     → See the high-level structure of dgt

   - **"Where is authentication handled?"**
     → Find auth-related files

   - **"What are the most complex files?"**
     → Identify files that might need refactoring

   - **"Show files modified in the last week"**
     → See recent changes

   - **"Explain the routing structure"**
     → Understand how routes work

3. **Click on nodes** in the graph to expand and see dependencies

4. **Right-click nodes** for options like:
   - Expand Dependencies
   - Show Callers
   - Explain Code
   - Show History
   - Analyze Complexity

5. **Use the controls** (top-right) to:
   - Toggle Dark/Light theme
   - Switch visualization modes
   - Change layout algorithm
   - Show/hide mini-map

## Features

### Graph Visualization
- **Force Layout** - Organic clustering
- **Hierarchical Layout** - Top-down view
- **Circular Layout** - Shows cycles clearly

### Visualization Modes
- **Dependencies** - Import/export relationships
- **Call Graph** - Function calls
- **Architecture** - High-level modules
- **Complexity** - Color by complexity
- **Changes** - Color by git activity

### Interactive Features
- Click nodes to expand
- Right-click for context menu
- Zoom in/out for different detail levels
- Hover for quick info

### AI Analysis
- Natural language queries
- Automatic code analysis
- Dependency discovery
- Complexity assessment
- Git history integration

## Troubleshooting

### Backend won't start

**Error: "Failed to execute Claude Code"**
- Check that Claude Code CLI is installed: `which claude`
- Verify authentication: `claude --version`
- Ensure you're in the right directory

**Error: "Cannot find module"**
- Run `cd /home/user/codescope && npm install`
- Check that node_modules exists

### Frontend won't start

**Error: "Cannot find module 'vite'"**
- Dependencies are in root: `/home/user/codescope/node_modules`
- Run from root: `cd /home/user/codescope && npm run dev:frontend`

### Claude Code errors

**"Process exited with code 1"**
- Check that REPO_PATH is correct in `.env`
- Verify the repository exists: `ls -la /home/user/dgt`
- Try running Claude Code manually: `cd /home/user/dgt && claude -p "list files"`

### Analysis is slow

This is normal! Claude Code is analyzing your entire codebase. First queries take 10-30 seconds.
Subsequent queries are cached and much faster.

## Architecture

### Frontend (`/home/user/codescope/frontend`)
- React + TypeScript + Vite
- React Flow for graph visualization
- Zustand for state management
- Tailwind CSS for styling
- Framer Motion for animations

### Backend (`/home/user/codescope/backend`)
- Node.js + Fastify + TypeScript
- Claude Code CLI integration (headless mode)
- Redis caching (optional)
- Server-Sent Events for streaming

### Flow
1. User asks question in chat
2. Frontend sends request to backend
3. Backend calls Claude Code CLI with prompt
4. Claude analyzes dgt repository
5. Response is parsed and formatted
6. Graph is built and streamed to frontend
7. User sees visual result + can explore

## Tips

1. **Start Simple**: Begin with "Show me the architecture" to get an overview

2. **Drill Down**: Click on interesting nodes to see their dependencies

3. **Use Context Menu**: Right-click nodes for more analysis options

4. **Try Different Layouts**: Switch between Force, Hierarchical, and Circular

5. **Explore Modes**: Toggle between Dependencies, Architecture, Complexity views

6. **Check History**: Use "Show History" to see file evolution

7. **Ask Natural Questions**: The AI understands plain English!

## Next Steps

- Explore the dgt codebase visually
- Try different queries and visualization modes
- Use the graph to understand code relationships
- Identify complex files that might need refactoring
- Share visualizations with your team (export feature coming soon!)

## Need Help?

Check the full README.md for more details, or open an issue on GitHub.

Enjoy exploring your code! 🔍
