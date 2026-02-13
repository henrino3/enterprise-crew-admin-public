# OpenClaw Admin - PRD for Codex

## Goal
Replicate the official OpenClaw Admin UI exactly as shown in reference screenshots.

## Reference Screenshots
The UI has two main sections:

### 1. Left Sidebar (~220px wide)
- **Header:** "OpenClaw Admin" text at top
- **Agent List:** Vertical list of agents, each showing:
  - Small circular avatar (emoji inside)
  - Agent name (bold, white text)
  - Skill count below name (muted gray, "X skills")
- **Selected State:** Highlighted background + left border accent
- **Colors:** Dark background (#13131d or similar), slightly lighter than main panel

### 2. Main Panel (SOUL.md Viewer/Editor)
- **Header Bar:** Shows current agent's emoji + "SOUL.md" title
- **Content Area:** Rendered markdown with:
  - Section headers styled prominently (## Core Truths, ## Vibe, etc.)
  - Body text in readable gray
  - Proper spacing between sections
  - Support for bullet points, bold text, etc.

## Exact Visual Requirements

### Color Palette
```
Background (main): #0f0f17
Sidebar background: #13131d  
Card/hover: #1a1a28
Selected: #1e1e2e
Border: #2a2a3a
Text primary: #ffffff
Text secondary: #9ca3af
Text muted: #6b7280
Accent: #6366f1 (indigo)
```

### Typography
- Agent names: 14px, font-medium, white
- Skill counts: 12px, gray-500
- Section headers: 18px, font-semibold, white
- Body text: 14px, gray-300, leading-relaxed

### Spacing
- Sidebar padding: 16px
- Agent items: py-2.5, px-4
- Main content: p-6
- Section gaps: mb-6

## Data Model

### Agents Array
```typescript
interface Agent {
  id: string;
  name: string;
  emoji: string;
  skills: number;
  soulPath: string;
}

const agents: Agent[] = [
  { id: "ada", name: "main", emoji: "🔮", skills: 47, soulPath: "~/clawd/SOUL.md" },
  { id: "spock", name: "Spock", emoji: "🖖", skills: 12, soulPath: "~/clawd-spock/SOUL.md" },
  { id: "scotty", name: "Scotty", emoji: "🔧", skills: 8, soulPath: "" },
];
```

## API Routes Needed

### GET /api/soul?agent={id}
Returns the SOUL.md content for the specified agent.

```typescript
// src/app/api/soul/route.ts
import { NextRequest, NextResponse } from "next/server";
import { readFileSync, existsSync } from "fs";
import { homedir } from "os";
import { join } from "path";

const AGENT_PATHS: Record<string, string> = {
  ada: join(homedir(), "clawd", "SOUL.md"),
  spock: join(homedir(), "clawd-spock", "SOUL.md"),
};

export async function GET(request: NextRequest) {
  const agent = request.nextUrl.searchParams.get("agent") || "ada";
  const path = AGENT_PATHS[agent];
  
  if (!path || !existsSync(path)) {
    return NextResponse.json({ content: "# SOUL.md not found" });
  }
  
  const content = readFileSync(path, "utf-8");
  return NextResponse.json({ content, agent });
}
```

## Component Structure

```
src/
  app/
    page.tsx          # Main layout with sidebar + content
    api/
      soul/
        route.ts      # API to read SOUL.md files
  components/
    AgentSidebar.tsx  # Left sidebar with agent list
    SoulViewer.tsx    # Markdown renderer for SOUL.md
```

## Key Implementation Notes

1. **Use react-markdown** for rendering SOUL.md content
2. **Fetch on agent selection** - useEffect to load SOUL.md when agent changes
3. **No tabs/navigation** - Just agent list → SOUL viewer
4. **Match the dark theme exactly** - Reference colors above
5. **Highlight selected agent** with left border + background change

## Tech Stack
- Next.js 14 (App Router)
- Tailwind CSS
- TypeScript
- react-markdown for MD rendering
- @tailwindcss/typography for prose styling

## Success Criteria
The final UI should be visually indistinguishable from the reference screenshot, with:
- Same layout proportions
- Same color scheme
- Same typography
- Working agent selection
- Real SOUL.md content loaded and rendered
