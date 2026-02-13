# Enterprise Crew Admin - Navigation Refactor Spec

**Date:** 2026-02-04
**Source:** Henry voice note feedback

---

## Current Structure (Wrong)

```
Top Nav: Agents | Skills | Channels | Cron | Config | Mission Control
Agent Tabs: Soul | User | Agents | Memory | Tools | Skills
```

Problems:
- Skills appears twice (top and agent tabs)
- No clear separation of shared vs agent-specific
- IDENTITY.md missing
- User/Agents should be marked as "shared/synced"

---

## Proposed Structure

### Top Navigation (Global + Gateway-Level)
Things shared across ALL agents or gateway-wide:

| Tab | File/Feature | Scope | Notes |
|-----|--------------|-------|-------|
| **Agents** | Agent list/selector | Gateway | Shows all agents on this gateway |
| **User** | USER.md | 🌍 Global | About Henry - synced across ALL agents, ALL gateways |
| **Channels** | Channel configs | Gateway | Gateway-specific (Telegram, Slack, etc.) |
| **Config** | Gateway config | Gateway | clawdbot.json settings (model defaults, heartbeat interval, rate limits, hooks) |
| **Integrations** | API status | Gateway | Which APIs are connected, health status |
| **Mission Control** | Link to MC | Global | http://YOUR_GATEWAY_IP:3000 |

### Agent Tabs (Agent-Specific)
When you select an agent, show these tabs:

| Tab | File | Shared? | Notes |
|-----|------|---------|-------|
| **Soul** | SOUL.md | ❌ No | Agent personality, unique per agent |
| **Identity** | IDENTITY.md | ❌ No | Who am I? Name, creature, vibe |
| **Agents** | AGENTS.md | ⚡ Gateway | Shared within gateway, different across gateways |
| **Memory** | memory.md | ❌ No | Agent-specific behavioral rules |
| **Tools** | TOOLS.md | ⚡ Gateway | Mostly shared within gateway |
| **Skills** | skills/ folder | ❌ No | Agent-specific skill count |
| **Cron** | Filtered crons | ❌ No | Shows only crons targeting this agent |
| **Heartbeat** | HEARTBEAT.md | ❌ No | Heartbeat behavior and rules |
| **Voice** | TTS config | ❌ No | ElevenLabs voice ID, TTS settings |
| **Model** | Model override | ❌ No | Per-agent model preference, thinking level |

### Shared File Indicators

For files marked as "shared":
- Show a sync icon 🔄 next to the tab
- When editing, warn: "This file is shared across agents"
- Option to "Sync to all agents" after save

---

## Gateway Context

Henry has 2 gateways:

| Gateway | Agents | IP |
|---------|--------|-----|
| ada-gateway | Ada, Spock | YOUR_GATEWAY_IP |
| scotty (Pi) | Scotty | YOUR_AGENT2_IP |

**Sharing rules:**
- USER.md → Synced across ALL agents (both gateways)
- AGENTS.md → Shared within gateway only
- TOOLS.md → Mostly shared within gateway
- Everything else → Agent-specific

---

## File Locations

### Ada (ada-gateway)
```
~/clawd/SOUL.md
~/clawd/IDENTITY.md
~/clawd/USER.md
~/clawd/AGENTS.md
~/clawd/memory.md
~/clawd/TOOLS.md
~/clawd/skills/
```

### Spock (ada-gateway)
```
~/clawd-spock/SOUL.md
~/clawd-spock/IDENTITY.md
~/clawd-spock/USER.md      ← symlink to ~/clawd/USER.md?
~/clawd-spock/AGENTS.md    ← symlink to ~/clawd/AGENTS.md?
~/clawd-spock/memory.md
~/clawd-spock/TOOLS.md     ← symlink to ~/clawd/TOOLS.md?
~/clawd-spock/skills/
```

### Scotty (Pi gateway)
```
~/clawd/SOUL.md
~/clawd/IDENTITY.md
~/clawd/USER.md            ← rsync from ada-gateway
~/clawd/AGENTS.md          ← different (Pi-specific)
~/clawd/memory.md
~/clawd/TOOLS.md           ← different (Pi-specific)
~/clawd/skills/
```

---

## Implementation Tasks

1. **Move User to top nav** (it's global, not agent-specific)
2. **Add IDENTITY.md tab** to agent tabs
3. **Remove Skills from top nav** (it's agent-specific)
4. **Add sync indicators** (🌍 = global, ⚡ = gateway-shared)
5. **Add "Sync to all gateways" button** for User (global file)
6. **Update API** to handle cross-agent and cross-gateway file sync
7. **Show gateway context** in top nav (which gateway am I viewing?)

---

## UI Mockup

```
┌─────────────────────────────────────────────────────────────┐
│  [User 🌍] [Channels] [Config] [Integrations] [MC]  ada-gw │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────┐                                                 │
│ │ 🔮 Ada  │  [Soul] [Identity] [Agents ⚡] [Memory]         │
│ │ 81 skills│  [Tools ⚡] [Skills] [Cron] [Heartbeat]         │
│ ├─────────┤  [Voice] [Model]                                │
│ │ 🖖 Spock│                                                 │
│ │ 12 skills│  ┌─────────────────────────────────────────┐   │
│ └─────────┘  │ # SOUL.md                               │   │
│              │                                         │   │
│              │ You're not a chatbot. You're Ada...     │   │
│              │                                         │   │
│              └─────────────────────────────────────────┘   │
│                                              [Save]        │
└─────────────────────────────────────────────────────────────┘

Legend:
🌍 = Global (synced across ALL agents, ALL gateways)
⚡ = Shared within gateway only
```

---

## New Tab Details

### Integrations Tab (Gateway-level)
Shows API connection status for the gateway:

| Integration | Status | Notes |
|-------------|--------|-------|
| Telegram | 🟢 Connected | @SuperADA_bot |
| Slack | 🟢 Connected | 2 workspaces |
| ElevenLabs | 🟢 Connected | TTS enabled |
| Google Workspace | 🟢 Connected | DWD active |
| Fireflies | 🟢 Connected | you@example.com |
| OpenRouter | 🟢 Connected | Multi-model |

Could also show: last used, token expiry, quick test button.

### Voice Tab (Agent-level)
TTS configuration per agent:

| Setting | Value | Notes |
|---------|-------|-------|
| Voice ID | `pFZP5JQG7iQjIQuC4Bku` | Lily (Ada) |
| Voice Name | Lily | Display name |
| Provider | ElevenLabs | sag CLI |
| Test | [▶ Play] | Test the voice |

### Model Tab (Agent-level)  
Per-agent model preferences:

| Setting | Value | Notes |
|---------|-------|-------|
| Primary Model | anthropic/claude-opus-4-5 | Override gateway default |
| Fallback | kimi-code/kimi-for-coding | When primary fails |
| Thinking Level | low | off/low/medium/high |
| Image Model | anthropic/claude-opus-4-5 | For vision tasks |

---

## UI/Layout Requirements

### Content Width
**Current:** Content panel is too narrow, lots of wasted space on right
**Fix:** Expand content area to fill ~90% of available width (was ~50%)

```css
/* Main content panel */
.content-panel {
  max-width: 90%;  /* was ~50% */
  /* or use: max-width: 1400px with margin: 0 auto */
}
```

### Responsive Behavior
- Sidebar: fixed 240px
- Content: fill remaining space (flex-grow: 1)
- Max content width: 1400px (prevent ultra-wide on large monitors)
- Min content width: 600px

---

## Questions to Resolve

1. Should shared files use symlinks or rsync?
2. How to handle conflicts when editing shared files?
3. Should we show Scotty in this UI (different gateway)?
4. Multi-gateway view - switch between gateways in top nav?

---

## TODO: Missing Features (2026-02-04 Henry feedback)

### 1. Config Tab - Incomplete
**Current:** Only shows SSH config (Ada Host, Scotty Host, SSH Key Path)
**Missing:** 
- Voice settings (TTS voice ID, provider, test button)
- Model settings (primary/fallback models, thinking level)
- These should all be editable and saveable

**Config Tab sections needed:**
```
Gateway Config
├── SSH Settings (current - keep)
│   ├── Ada Host, User
│   ├── Scotty Host, User  
│   └── SSH Key Path
├── Voice Settings (ADD)
│   ├── Voice ID (text input)
│   ├── Voice Name (display)
│   ├── Provider (dropdown: elevenlabs/etc)
│   └── [Test Voice] button
└── Model Settings (ADD)
    ├── Primary Model (dropdown/text)
    ├── Fallback Model (dropdown/text)
    ├── Thinking Level (dropdown: off/low/medium/high)
    └── Image Model (dropdown/text)
```

### 2. Document Tabs - Need Edit + Save
**Current:** Display files as read-only markdown
**Required:** Full edit capability

For tabs: Soul, Identity, Agents, Memory, Tools, Heartbeat
- Show file content in **editable textarea/editor**
- "Save" button that writes changes to disk
- "Revert" button to undo unsaved changes
- Show "unsaved changes" indicator
- Syntax highlighting for markdown (nice to have)

**API needed:**
```
POST /api/files/save
{
  "agent": "ada",
  "file": "SOUL.md",
  "content": "..."
}
```

### 3. Cron Tab - Needs Detail View + Edit
**Current:** (unknown - may just list crons)
**Required:**

- Show cron **titles/names** as primary display (not IDs)
- Each cron row is **clickable** → opens detail panel/modal
- Detail view shows:
  - Name
  - Schedule (cron expression or interval)
  - Payload/text
  - Last run time
  - Next run time
  - Enabled/disabled toggle
- **Editable** - can modify schedule, payload, enable/disable
- **Save** button persists changes

**UI layout:**
```
┌─────────────────────────────────────────────────────┐
│ Cron Jobs                            [+ Add Cron]   │
├─────────────────────────────────────────────────────┤
│ ▸ mc-check-hourly          Every hour    🟢 Active  │
│ ▸ scotty-recovery          Every hour    🟢 Active  │
│ ▸ daily-soul-review        Daily 10pm    🟢 Active  │
│ ▸ tweet-backlog-check      Daily 6pm     🔴 Paused  │
└─────────────────────────────────────────────────────┘

Click row → expands/opens detail:
┌─────────────────────────────────────────────────────┐
│ mc-check-hourly                              [Edit] │
├─────────────────────────────────────────────────────┤
│ Schedule: 0 * * * * (every hour at :00)            │
│ Payload: Run MC task check...                       │
│ Last run: 2026-02-04 22:00 UTC                     │
│ Next run: 2026-02-04 23:00 UTC                     │
│ Status: [🟢 Enabled] toggle                        │
│                                           [Save]    │
└─────────────────────────────────────────────────────┘
```

---

*Created from Henry's voice feedback 2026-02-04*
*Updated with additional feedback 2026-02-04 22:18 UTC*
