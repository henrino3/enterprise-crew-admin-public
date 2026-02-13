# OpenClaw Admin - Backend Integration PRD

## Overview
Connect the OpenClaw Admin UI to our actual Enterprise Crew infrastructure so it can read/write real data.

## Our Infrastructure

### Gateways
| Gateway | IP | Agents | Config Path |
|---------|-----|--------|-------------|
| **ada-gateway** | YOUR_GATEWAY_IP | Ada, Spock | `~/.clawdbot/openclaw.json` |
| **scotty** (Pi) | YOUR_AGENT2_IP | Scotty | `~/.clawdbot/openclaw.json` |

### Agent Workspaces
| Agent | Workspace Path | SOUL.md | Skills Dir |
|-------|---------------|---------|------------|
| **Ada** | `/home/user/agent-workspace/` | `SOUL.md` | `skills/` |
| **Spock** | `/home/user/agent-spock/` | `SOUL.md` | `skills/` |
| **Scotty** | `/home/user/agent-workspace/` (on Pi) | `SOUL.md` | `skills/` |

## API Routes to Implement

### 1. GET /api/agents
Returns list of configured agents with real data.

```typescript
// Response
{
  agents: [
    {
      id: "ada",
      name: "Ada",
      emoji: "🔮",
      model: "anthropic/claude-opus-4-5",
      skills: 47,  // Count from skills/ directory
      status: "online",  // Check gateway health
      workspace: "/home/user/agent-workspace",
      gateway: "ada-gateway"
    },
    // ... more agents
  ]
}
```

**Implementation:**
- SSH to ada-gateway: `ls ~/clawd/skills | wc -l` for skill count
- SSH to Pi: `ls ~/clawd/skills | wc -l` for Scotty
- Parse `~/.clawdbot/openclaw.json` for model info

### 2. GET /api/soul?agent={id}
Returns SOUL.md content for an agent.

```typescript
// Response
{
  agent: "ada",
  content: "# SOUL.md - Ada\n\n...",
  path: "/home/user/agent-workspace/SOUL.md"
}
```

**Implementation:**
- Ada/Spock: Read directly from filesystem (same machine)
- Scotty: SSH to Pi and cat the file

### 3. PUT /api/soul?agent={id}
Saves SOUL.md content.

```typescript
// Request body
{ content: "# SOUL.md - Ada\n\n..." }

// Response
{ success: true, saved: "/home/user/agent-workspace/SOUL.md" }
```

### 4. GET /api/skills?agent={id}
Returns list of skills for an agent.

```typescript
// Response
{
  agent: "ada",
  skills: [
    {
      name: "github",
      description: "Interact with GitHub using gh CLI",
      path: "skills/github/SKILL.md",
      enabled: true
    },
    // ... more skills
  ],
  count: 47
}
```

**Implementation:**
- Read `skills/*/SKILL.md` files
- Parse YAML frontmatter for name/description
- Check if skill is in agent's allowlist (from gateway config)

### 5. GET /api/channels?agent={id}
Returns channel configuration.

```typescript
// Response
{
  channels: [
    {
      type: "telegram",
      enabled: true,
      accountId: "default",
      botUsername: "SuperADA_bot"
    },
    {
      type: "slack", 
      enabled: true,
      workspace: "your-company"
    }
  ]
}
```

**Implementation:**
- Parse `~/.clawdbot/openclaw.json` for channel config

### 6. GET /api/config?gateway={id}
Returns full gateway configuration.

```typescript
// Response
{
  gateway: "ada-gateway",
  config: { /* full openclaw.json contents */ }
}
```

### 7. PUT /api/config?gateway={id}
Updates gateway configuration.

```typescript
// Request
{ config: { /* partial or full config */ } }

// Response
{ success: true, restarted: true }
```

**Implementation:**
- Write to `~/.clawdbot/openclaw.json`
- Optionally restart gateway with SIGHUP

### 8. POST /api/gateway/restart?gateway={id}
Restarts a gateway.

```typescript
// Response
{ success: true, gateway: "ada-gateway" }
```

**Implementation:**
- Send SIGHUP to gateway process
- Or use `openclaw gateway restart`

## SSH Helper

Since Scotty is on a different machine (Pi), create an SSH utility:

```typescript
// lib/ssh.ts
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const HOSTS = {
  'ada-gateway': 'your-username@YOUR_GATEWAY_IP',
  'scotty': 'your-user@YOUR_AGENT2_IP',
};

export async function sshExec(host: string, command: string): Promise<string> {
  const { stdout } = await execAsync(`ssh ${HOSTS[host]} "${command}"`);
  return stdout.trim();
}
```

## Data Sources Reference

### Gateway Config Location
```
~/.clawdbot/openclaw.json
```

### SOUL.md Paths
```
Ada:    /home/user/agent-workspace/SOUL.md
Spock:  /home/user/agent-spock/SOUL.md
Scotty: /home/user/agent-workspace/SOUL.md (SSH to YOUR_AGENT2_IP)
```

### Skills Directories
```
Ada:    /home/user/agent-workspace/skills/
Spock:  /home/user/agent-spock/skills/
Scotty: /home/user/agent-workspace/skills/ (SSH to Pi)
```

### Memory Files
```
Ada:    /home/user/agent-workspace/memory.md
Spock:  /home/user/agent-spock/memory.md
Scotty: /home/user/agent-workspace/memory.md
```

## Agent Mapping

Update the agents array to map to our real agents:

```typescript
const agents: Agent[] = [
  { 
    id: "ada", 
    name: "Ada", 
    emoji: "🔮", 
    role: "Brain + BD/Sales",
    gateway: "ada-gateway",
    workspace: "/home/user/agent-workspace"
  },
  { 
    id: "spock", 
    name: "Spock", 
    emoji: "🖖", 
    role: "Research & Ops",
    gateway: "ada-gateway",
    workspace: "/home/user/agent-spock"
  },
  { 
    id: "scotty", 
    name: "Scotty", 
    emoji: "🔧", 
    role: "Builder",
    gateway: "scotty",
    workspace: "/home/user/agent-workspace",
    sshHost: "your-user@YOUR_AGENT2_IP"
  },
];
```

## Environment Variables

```env
# .env.local
ADA_GATEWAY_HOST=YOUR_GATEWAY_IP
SCOTTY_GATEWAY_HOST=YOUR_AGENT2_IP
SSH_KEY_PATH=~/.ssh/id_rsa
```

## Priority Order

1. **SOUL.md viewer/editor** - GET/PUT /api/soul (most visible feature)
2. **Skills list** - GET /api/skills (show real skill counts)
3. **Agents list** - GET /api/agents (real status/model info)
4. **Gateway config** - GET/PUT /api/config (advanced)
5. **Channels** - GET /api/channels (nice to have)

## Notes

- The UI runs on Henry's Mac (YOUR_MAC_IP)
- Ada/Spock workspaces are on ada-gateway (YOUR_GATEWAY_IP) - need SSH
- Scotty workspace is on Pi (YOUR_AGENT2_IP) - need SSH
- For local dev, can mock data or SSH tunnel

## Testing

```bash
# Test SOUL.md API
curl http://localhost:3000/api/soul?agent=ada

# Test skills API  
curl http://localhost:3000/api/skills?agent=ada

# Test agents API
curl http://localhost:3000/api/agents
```
