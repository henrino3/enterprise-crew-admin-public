# Enterprise Crew Admin - Merged Spec

**Goal:** Build the definitive admin UI combining best of both existing versions.

## Screenshot Reference
Mac version screenshot: /tmp/mac-admin.png (send to Codex)

## Features to Merge

### From Mac Version (http://YOUR_MAC_IP:3000)
- ✅ Real config reading from `~/.clawdbot/openclaw.json`
- ✅ Tool permission toggles (checkboxes that work)
- ✅ "Nerf All" / "Full Access" bulk actions
- ✅ Save Config button (needs to call API, not local file)
- ✅ Gateway restart buttons

### From Pi Version (Scotty's build)
- ✅ Sidebar navigation (Agent Overview, SOUL Editor, Skills Manager, System Status)
- ✅ Beautiful agent cards with emoji, status indicator, model, location
- ✅ Quick Stats panel (Active Agents, Tasks Today, Uptime)
- ✅ Mission Control integration panel (Backlog/In Progress/Review/Done)
- ✅ "All Systems Operational" status badge
- ✅ Dark theme with indigo/emerald accents

## Required Pages

### 1. Agent Overview (default)
- Agent cards for Ada, Spock, Scotty
- Each card shows: emoji, name, role, model, location, status, active tasks
- Click card to expand tool permissions (like Mac version)
- Mission Control task counts (fetch from http://YOUR_GATEWAY_IP:3000/api/tasks)

### 2. SOUL Editor
- View/edit SOUL.md for each agent
- Syntax highlighted markdown editor
- Save button that writes to agent's workspace

### 3. Skills Manager  
- List installed skills per agent
- Enable/disable skills
- Show skill descriptions

### 4. System Status
- Gateway status for ada-gateway and scotty-gateway
- Restart buttons
- Service health checks

## API Endpoints to Use

```
# Mission Control (ada-gateway)
GET  http://YOUR_GATEWAY_IP:3000/api/tasks

# Gateway config (needs new endpoint or SSH)
# For now: read config via API call to gateway
```

## Tech Stack
- Next.js 14+ with App Router
- Tailwind CSS
- TypeScript
- Fetch from real APIs, no hardcoded data

## Config Path Issue
The app should fetch config from the GATEWAY, not local filesystem.
Option 1: Add API endpoint to OpenClaw gateway for config read/write
Option 2: SSH tunnel to gateway from Mac
Option 3: Run the admin UI on ada-gateway itself

## Color Scheme (from Pi version)
- Background: #0a0a0f
- Cards: #12121a  
- Borders: #2a2a3a
- Text: #ededed
- Accent: #6366f1 (indigo)
- Success: #22c55e
- Warning: #f59e0b

## Agent Colors
- Ada: #8b5cf6 (purple)
- Spock: #3b82f6 (blue)
- Scotty: #f59e0b (amber)

## Deliverable
Working admin at ~/Code/openclaw-admin that:
1. Shows all 3 agents with real status
2. Fetches MC task counts from API
3. Has sidebar navigation
4. Tool permissions that save (even if to local file for now)
