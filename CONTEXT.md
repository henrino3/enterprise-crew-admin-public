# Enterprise Crew Admin - Project Context

**Load this file when working on Enterprise Crew Admin.**

## Overview

Enterprise Crew Admin is a web UI for managing OpenClaw agents. It shows agent configurations, SOUL.md files, and provides controls for the Enterprise Crew (Ada, Spock, Scotty).

## URLs & Locations

| Item | Location |
|------|----------|
| **Live URL** | http://YOUR_GATEWAY_IP:3002 |
| **Source Code** | `~/clawd/projects/enterprise-crew-admin/` |
| **GitHub** | https://github.com/henrino3/enterprise-crew-admin |
| **Systemd Service** | `crew-admin` (auto-starts on boot) |
| **Port** | 3002 |

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **Language:** TypeScript
- **Markdown:** react-markdown + @tailwindcss/typography
- **Package Manager:** pnpm

## Key Files

```
src/
  app/
    page.tsx              # Main layout (sidebar + content)
    globals.css           # Tailwind imports
    api/
      soul/route.ts       # Read SOUL.md files
      config/route.ts     # Read/write agent configs
  components/
    AgentSidebar.tsx      # Left sidebar with agent list
    SoulViewer.tsx        # Markdown renderer
```

## Features

1. **Agent Sidebar** - Lists Ada 🔮, Spock 🖖, Scotty 🔧
2. **SOUL.md Viewer** - View/edit agent personality files
3. **Tabs** - Soul, User, Agents, Memory, Tools, Skills
4. **Gateway Restart** - Button to restart OpenClaw gateway

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/soul?agent=ada` | GET | Read SOUL.md for agent |
| `/api/config` | GET | Read gateway config |
| `/api/config` | POST | Write gateway config |
| `/api/restart` | POST | Restart gateway |

## Agent File Paths

```typescript
const AGENT_PATHS = {
  ada: "~/clawd/SOUL.md",
  spock: "~/clawd-spock/SOUL.md",
  scotty: "~/clawd-scotty/SOUL.md"  // via SSH to Pi
};
```

## Design System

```
Colors:
  Background (main): #0f0f17
  Sidebar: #13131d
  Card/hover: #1a1a28
  Selected: #1e1e2e
  Border: #2a2a3a
  Text primary: #ffffff
  Text secondary: #9ca3af
  Accent: #6366f1 (indigo)
```

## Service Management

```bash
# Check status
sudo systemctl status crew-admin

# Restart
sudo systemctl restart crew-admin

# View logs
journalctl -u crew-admin -f

# Stop
sudo systemctl stop crew-admin
```

## Build & Deploy

```bash
# Development
cd ~/clawd/projects/enterprise-crew-admin
pnpm dev  # Runs on localhost:3000

# Production build
pnpm build
pnpm start  # Runs on port 3002

# Deploy changes
git add . && git commit -m "message" && git push
sudo systemctl restart crew-admin
```

---

## Build History & Lessons Learned

**Session:** 2e5ec52e (Feb 2, 2026)

### What Happened

1. **Initial request:** Build UI based on OpenClaw Admin reference screenshot
2. **Confusion:** Codex started building on Mac, Scotty built separately on Pi
3. **Double build:** Two versions existed (Mac:3000, Pi:3002)
4. **Client-side error:** Initial deployment showed "Application error: a client-side exception"
5. **Root cause:** Tailwind/PostCSS not configured properly

### Key Fixes Applied

1. **PostCSS Config** - Required `@tailwindcss/postcss` not default postcss
   ```js
   // postcss.config.js
   module.exports = {
     plugins: {
       '@tailwindcss/postcss': {},
     },
   }
   ```

2. **Inline Styles Fallback** - When Tailwind fails, use inline styles temporarily

3. **Model Object Parsing** - Config model can be string or object:
   ```typescript
   const modelStr = typeof model === 'string' ? model : model?.primary || 'unknown';
   ```

### Rules Established

1. **Always verify with agent-browser** before claiming something is "live"
2. **One build location** - Use `~/clawd/projects/` on ada-gateway, not multiple machines
3. **Log to MC** - Create task card before building, log activities as you work
4. **Test the URL** - Take screenshot as proof before reporting done

### Common Issues

| Issue | Solution |
|-------|----------|
| Tailwind not applying | Check postcss.config.js, restart dev server |
| Client-side exception | Check browser console, usually config parsing |
| Port in use | `lsof -i :3002` and kill old process |
| Service not starting | Check `journalctl -u crew-admin` for errors |

---

## Reference Screenshot

The target UI (OpenClaw Admin) shows:
- Left sidebar (~220px) with agent list
- Main panel with SOUL.md viewer
- Dark theme with indigo accents
- Agent avatars with emojis

---

## Related Files

- `PRD.md` - Original product requirements
- `EXACT-SPEC.md` - Pixel-perfect specifications
- `MERGED-SPEC.md` - Combined spec from multiple sources
- `BACKEND-PRD.md` - API/backend requirements

---

*Last updated: 2026-02-04*
