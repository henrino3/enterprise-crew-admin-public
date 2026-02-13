# OpenClaw Admin - EXACT Design Spec

**Reference:** Screenshot from Henry showing official OpenClaw Admin UI

## Layout

### Left Sidebar (Agent List)
- Header: "OpenClaw Admin" 
- List of agents with:
  - Avatar/emoji
  - Agent name
  - Skill count (e.g., "39 skills", "5 skills")
- Selected agent highlighted
- Scrollable list

### Main Panel (SOUL.md Editor)
- Shows SOUL.md content for selected agent
- Markdown rendered with sections:
  - "Core Truths" 
  - "Vibe" (internal vs external settings)
- Editable content area

### Agents to show:
- Ada (main) - 🔮
- Spock - 🖖  
- Scotty - 🔧

## Color Scheme
- Dark background
- Sidebar slightly lighter
- Selected agent has accent highlight
- Text in light gray/white

## Functionality
1. Click agent in sidebar → load their SOUL.md
2. Edit SOUL.md content
3. Save changes

## Data Source
- Read SOUL.md from each agent's workspace:
  - Ada: ~/clawd/SOUL.md
  - Spock: ~/clawd-spock/SOUL.md (if exists)
  - Scotty: via SSH to Pi

## Tech
- Next.js
- Tailwind
- Markdown renderer (react-markdown or similar)
