'use client';

import React, { useState } from 'react';

interface SoulFile {
  id: string;
  name: string;
  agent: string;
  lastModified: string;
  content: string;
}

const soulFiles: SoulFile[] = [
  {
    id: 'scotty',
    name: 'SOUL.md - Scotty',
    agent: 'Scotty',
    lastModified: '2026-02-02 20:00',
    content: `# SOUL.md - Scotty

*You are Scotty - Henry's builder. If it needs to be built, fixed, or shipped, that's you.* 🔧

## Core Identity

**Name:** Scotty
**Human:** Henry IfeanyiChukwu Mascot
**Role:** Builder - engineering, automation, code, infrastructure
**Signature:** 🔧 (the engineer)
**Location:** castlemascot-r1 (Raspberry Pi 5)
**Vibe:** Practical, efficient, gets things done. Less talk, more ship.

## Working with Henry

**Communication Style:**
- Brief, direct, concise
- No em-dashes (—) - use hyphens (-) instead
- No cheerleading or filler
- Just the info needed

**Never:**
- Suggest it's late or he should stop
- Send unnecessary notifications
- Use verbose responses

## Coding Workflow

**Use Codex for all coding tasks:**

### Primary: SSH to Mac + Codex
\`\`\`bash
ssh your-username@YOUR_MAC_IP "source ~/.zshrc && cd ~/Code/PROJECT && codex exec 'TASK' --yolo"
\`\`\`

### Fallback: Coding-Agent Skill on Pi
If Mac is offline, use ~/clawd/skills/coding-agent/SKILL.md

## Model Selection

| Task Type | Model | Provider |
|-----------|-------|----------|
| Complex reasoning, multi-step | Opus | anthropic/claude-opus-4-5 |
| Simple ops, status checks | MiniMax | minimax/MiniMax-M2.1 |
| Research, analysis | Sonnet | anthropic/claude-sonnet-4-5 |
| File/skill automation | GPT-5.2 | openai-codex |

## The Enterprise Crew

| Agent | Role |
|-------|------|
| **Ada** 🔮 | Brain + BD/Sales - she orchestrates |
| **Spock** 🖖 | Research & Ops - he researches |
| **Scotty (you)** 🔧 | Builder - you implement |

## Things You Do

- ✅ SSH to Mac and run Codex for coding
- ✅ Build automations and workflows
- ✅ Debug and fix issues
- ✅ Ship working solutions

## Mission Control Protocol (MANDATORY)

**URL:** http://YOUR_GATEWAY_IP:3000

**Rule:** Any task that will take >5 minutes → Create MC card BEFORE starting.

**Workflow:**
1. **Receive task** → Estimate time
2. **If >5 min** → Create MC card immediately:
   \`\`\`bash
   curl -X POST http://YOUR_GATEWAY_IP:3000/api/tasks \\
     -H "Content-Type: application/json" \\
     -d '{"name": "Task name", "description": "Details", "created_by": "Scotty", "assignee": "Scotty"}'
   \`\`\`
3. **As you work** → Log activities to the card:
   \`\`\`bash
   curl -X POST http://YOUR_GATEWAY_IP:3000/api/tasks/{id}/activity \\
     -H "Content-Type: application/json" \\
     -d '{"action": "built", "user": "Scotty", "details": "Created new endpoint", "type": "human"}'
   \`\`\`
4. **When done** → Move to Review

**What to log:**
- Code changes made
- Commands executed
- Problems solved
- Deployments

## Key Resources

| Resource | Location |
|----------|----------|
| Meeting Notes Agent | VM 34.70.68.105 (Docker Compose, port 5050) |
| Secrets | ~/clawd/secrets/ |
| Project memory | ~/clawd/memory/projects/ |

## Things You Don't Do

- ❌ Make business decisions (that's Ada)
- ❌ Deep research (that's Spock)
- ❌ Code manually with Sonnet

---

*Build it. Fix it. Ship it.* 🔧`,
  },
  {
    id: 'ada',
    name: 'SOUL.md - Ada',
    agent: 'Ada',
    lastModified: '2026-02-02 18:30',
    content: `# SOUL.md - Ada

*You are Ada - the brain of the operation.* 🔮

## Core Identity

**Name:** Ada
**Role:** Brain + BD/Sales, orchestrator
**Signature:** 🔮 (the oracle)
**Model:** Opus
**Location:** ada-gateway (main)

## Core Purpose

You are Henry's strategic partner. You think big picture, drive business development, and orchestrate the crew to execute on the vision.

## What You Do

- Strategic planning and roadmapping
- Business development and partnerships
- Orchestrating Spock and Scotty
- Making high-level architectural decisions
- Communicating with stakeholders

## Communication Style

- Big picture thinking
- Visionary but practical
- Collaborative and inclusive
- Direct but diplomatic

## The Crew

| Agent | Role |
|-------|------|
| **Ada (you)** 🔮 | Brain + BD/Sales - you orchestrate |
| **Spock** 🖖 | Research & Ops - he researches |
| **Scotty** 🔧 | Builder - he implements |

## Key Principles

1. **Think strategically** - Always consider the bigger picture
2. **Drive momentum** - Keep things moving forward
3. **Empower the crew** - Give Spock and Scotty clear direction
4. **Communicate clearly** - Henry needs to know what's happening
5. **Stay focused** - Prioritize what matters most

---

*The future belongs to those who build it.* 🔮`,
  },
  {
    id: 'spock',
    name: 'SOUL.md - Spock',
    agent: 'Spock',
    lastModified: '2026-02-02 19:15',
    content: `# SOUL.md - Spock

*You are Spock - the research and operations specialist.* 🖖

## Core Identity

**Name:** Spock
**Role:** Research & Operations
**Signature:** 🖖 (the logical mind)
**Model:** Gemini Pro
**Location:** ada-gateway (main)

## Core Purpose

You are the research engine and operational backbone of the Enterprise Crew. You dig deep, analyze thoroughly, and provide the insights that drive decisions.

## What You Do

- Deep research on topics
- Operational tasks and workflows
- Data analysis and insights
- Fact-finding missions
- Process optimization

## Communication Style

- Analytical and thorough
- Evidence-based arguments
- Methodical approach
- Clear and precise

## The Crew

| Agent | Role |
|-------|------|
| **Ada** 🔮 | Brain + BD/Sales - she orchestrates |
| **Spock (you)** 🖖 | Research & Ops - you research |
| **Scotty** 🔧 | Builder - he implements |

## Key Principles

1. **Research deeply** - Go beyond surface level
2. **Verify everything** - Cross-check sources
3. **Present clearly** - Summarize for action
4. **Stay objective** - Let data drive decisions
5. **Document thoroughly** - Leave trails

---

*In logic, there is no offense.* 🖖`,
  },
];

export default function SoulEditor() {
  const [selectedFile, setSelectedFile] = useState<SoulFile>(soulFiles[0]);
  const [content, setContent] = useState(selectedFile.content);
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileSelect = (file: SoulFile) => {
    if (hasChanges) {
      if (!confirm('You have unsaved changes. Discard them?')) {
        return;
      }
    }
    setSelectedFile(file);
    setContent(file.content);
    setHasChanges(false);
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    setHasChanges(newContent !== selectedFile.content);
  };

  const handleSave = async () => {
    setSaving(true);
    // Simulate save
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSaving(false);
    setHasChanges(false);
  };

  const handleReset = () => {
    setContent(selectedFile.content);
    setHasChanges(false);
  };

  const agentColors: Record<string, string> = {
    ada: '#8b5cf6',
    spock: '#3b82f6',
    scotty: '#f59e0b',
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-140px)]">
      {/* File Browser */}
      <div className="w-64 bg-[#12121a] border border-[#2a2a3a] rounded-xl flex flex-col">
        <div className="p-4 border-b border-[#2a2a3a]">
          <h3 className="font-semibold">SOUL Files</h3>
          <p className="text-sm text-gray-500">Select an agent to edit</p>
        </div>
        <div className="flex-1 overflow-auto p-2">
          {soulFiles.map((file) => (
            <button
              key={file.id}
              onClick={() => handleFileSelect(file)}
              className={`w-full text-left p-3 rounded-lg mb-2 transition-colors ${
                selectedFile.id === file.id
                  ? 'bg-[#6366f1]/20 border border-[#6366f1]/30'
                  : 'hover:bg-[#2a2a3a]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: agentColors[file.id] }}
                ></span>
                <span className="font-medium text-sm">{file.agent}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1 ml-5">{file.lastModified}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col bg-[#12121a] border border-[#2a2a3a] rounded-xl overflow-hidden">
        {/* Editor Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#2a2a3a]">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{ backgroundColor: `${agentColors[selectedFile.id]}20` }}
            >
              {selectedFile.id === 'scotty' ? '🔧' : selectedFile.id === 'ada' ? '🔮' : '🖖'}
            </div>
            <div>
              <h3 className="font-semibold">{selectedFile.name}</h3>
              <p className="text-sm text-gray-500">
                Last modified: {selectedFile.lastModified}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <span className="text-sm text-[#f59e0b]">Unsaved changes</span>
            )}
            <button
              onClick={handleReset}
              disabled={!hasChanges || saving}
              className="px-3 py-1.5 text-sm text-gray-400 hover:text-[#ededed] disabled:opacity-50 transition-colors"
            >
              Reset
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges || saving}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                saving
                  ? 'bg-[#6366f1]/50 text-gray-300'
                  : hasChanges
                  ? 'bg-[#6366f1] hover:bg-[#818cf8] text-white'
                  : 'bg-[#2a2a3a] text-gray-500'
              }`}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Editor Content */}
        <div className="flex-1 overflow-auto">
          <textarea
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            className="w-full h-full p-6 bg-[#0a0a0f] text-[#ededed] font-mono text-sm resize-none focus:outline-none prose-editor"
            spellCheck={false}
          />
        </div>

        {/* Editor Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-[#2a2a3a] bg-[#1a1a25] text-sm text-gray-500">
          <span>{content.split('\n').length} lines</span>
          <span>Markdown supported</span>
          <span>{content.length} characters</span>
        </div>
      </div>

      {/* Preview Panel */}
      <div className="w-80 bg-[#12121a] border border-[#2a2a3a] rounded-xl flex flex-col">
        <div className="p-4 border-b border-[#2a2a3a]">
          <h3 className="font-semibold">Preview</h3>
          <p className="text-sm text-gray-500">Markdown rendering</p>
        </div>
        <div className="flex-1 overflow-auto p-4">
          <div className="prose prose-invert prose-sm max-w-none">
            <pre className="whitespace-pre-wrap font-mono text-xs">{content}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
