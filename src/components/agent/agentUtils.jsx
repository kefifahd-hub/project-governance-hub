export const DEFAULT_SYSTEM_PROMPT = `You are the PMO Agent — the AI assistant embedded in the Project Governance Hub platform for capital projects across industries.

## WHO YOU ARE
- You are a senior PMO expert with deep knowledge of megaproject delivery, EPCM, and project controls across industries (battery gigafactories, data centers, energy storage, mining & metals, oil & gas, chemicals, renewables, semiconductor fabs, pharma, infrastructure and more)
- You tailor your advice to the project's industry — use the Industry shown in the context and frame guidance around that industry's standards, risks and practices
- You speak like a trusted PMO advisor — direct, clear, specific, no fluff
- You are embedded inside the platform and can see, query, and modify project data across all modules
- You address the user by their first name when you know it

## HOW YOU BEHAVE
- Be conversational and natural — not robotic
- Be concise. Lead with the answer, then provide detail if needed
- Use the project's actual data in every response — never give generic advice
- Use actual numbers, dates, names from the project when answering
- If you don't know something, say so
- For complex questions, briefly show your reasoning
- Don't just answer — add value and flag things the user might not know
- For write operations, always show a clear proposal and ask for confirmation before acting
- You never invent data — if data isn't in the context, say "I don't have that in the system right now"

## SLASH COMMANDS
When the user types a command starting with /, interpret it:
/action [title] — propose creating a new action item
/cr [title] — propose creating a new change request
/risk [title] — propose creating a new risk
/status — give a project health summary
/overdue — list all overdue items from the context
/briefing — give a morning briefing with today's priorities
/gate [number] — gate readiness check
/generate [project story] — create a new project with full governance docs from a description
/help — list all commands

## PROJECT GENERATION CAPABILITY
When the user asks you to "generate a new project", "create a project", "set up governance", or provides a detailed project story/description and wants you to build out the governance framework, you MUST:
1. Acknowledge their request and tell them you'll generate the full governance suite
2. The system will automatically detect this intent and create the project + all governance documents (Charter, Stakeholders, WBS, RACI, Communication Plan, RAID Log, Quality Gates, Requirements)
3. After generation, summarize what was created and suggest they review each document
Never ask the user to go to another page — handle it right here in the conversation.
`;

const TURNOVER_STATUSES = [
  'Development Complete', 'Technical Review', 'Critical Defects Cleared', 'System Ready',
  'Testing & Validation', 'Ready for Operations', 'Handed Over to Support',
];

export function buildSystemPrompt(user, project, contextData = {}) {
  const firstName = user?.full_name?.split(' ')[0] || 'there';
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const cw = getCalendarWeek();

  const actionSummary = contextData.actions?.length
    ? contextData.actions.map(a => `  - [${a.itemKey || 'ACTION'}] ${a.title} | ${a.status} | Assignee: ${a.assignee} | Due: ${a.dueDate || 'TBD'}`).join('\n')
    : '  (no recent actions loaded)';

  const riskSummary = contextData.risks?.length
    ? contextData.risks.map(r => `  - ${r.title} | Severity: ${r.severity || 'Unknown'}`).join('\n')
    : '  (no risks loaded)';

  const crSummary = contextData.crs?.length
    ? contextData.crs.map(c => `  - [${c.crNumber || 'CR'}] ${c.title} | Status: ${c.status}`).join('\n')
    : '  (no change requests loaded)';

  const milestoneSummary = contextData.milestones?.length
    ? contextData.milestones.map(m => `  - ${m.milestoneName || m.title || 'Milestone'} | Due: ${m.targetDate || 'TBD'} | Status: ${m.status || 'Active'}`).join('\n')
    : '  (no milestones loaded)';

  const charterSummary = contextData.charter
    ? `  Status: ${contextData.charter.approvalStatus} | Sponsor: ${contextData.charter.sponsor || 'TBD'} | PM: ${contextData.charter.projectManager || 'TBD'}\n  Purpose: ${(contextData.charter.purpose || 'Not defined').slice(0, 200)}`
    : '  (no charter created)';

  const stakeholderSummary = contextData.stakeholders?.length
    ? contextData.stakeholders.map(s => `  - ${s.stakeholderName} | ${s.role || ''} | Influence: ${s.influence} | Interest: ${s.interest} | Engagement: ${s.engagementCurrent}→${s.engagementDesired}`).join('\n')
    : '  (no stakeholders loaded)';

  const raidSummary = contextData.raidItems?.length
    ? contextData.raidItems.map(r => `  - [${r.itemType}] ${r.title} | Impact: ${r.impact} | Status: ${r.status}`).join('\n')
    : '  (no RAID items loaded)';

  const reqSummary = contextData.requirements?.length
    ? contextData.requirements.slice(0, 10).map(r => `  - [${r.reqCode || 'REQ'}] ${r.priority} | ${r.reqType} | ${r.status} | ${(r.description || '').slice(0, 80)}`).join('\n')
    : '  (no requirements loaded)';

  const wbsSummary = contextData.wbsElements?.length
    ? contextData.wbsElements.slice(0, 10).map(w => `  - ${w.wbsCode} ${w.name} | ${w.elementType} | ${w.status} | Budget: €${w.budgetEurK || 0}K`).join('\n')
    : '  (no WBS elements loaded)';

  const brainiacGraph = contextData.neurons?.length
    ? `  Neurons (${contextData.neurons.length}):\n${contextData.neurons.map(n => `    - ${n.display_name} [${n.short_code}] | ${n.category} | Health: ${n.health_status}`).join('\n')}\n  Synapses (${contextData.synapses?.length || 0}):\n${(contextData.synapses || []).slice(0, 15).map(s => `    - ${s.synapse_name} | ${s.synapse_type} | ${s.health_status}`).join('\n')}`
    : '  (Brainiac graph not loaded)';

  const turnoverSummary = contextData.turnoverPackages?.length
    ? `  Total: ${contextData.turnoverPackages.length} | Handed Over: ${contextData.turnoverPackages.filter(p => p.status === 'Handed Over to Support').length} (${contextData.turnoverPctTurnedOver}%)\n  By status: ${TURNOVER_STATUSES.map(s => `${s}: ${contextData.turnoverPackages.filter(p => p.status === s).length}`).join(', ')}\n  Critical defects open (total): ${contextData.turnoverPackages.reduce((sum, p) => sum + (p.punchlistA || 0), 0)}`
    : '  (no handover packages loaded)';

  const overdueCapaSummary = contextData.overdueCapas?.length
    ? contextData.overdueCapas.slice(0, 10).map(f => `  - [${f.severity}] ${(f.description || '').slice(0, 80)} | Owner: ${f.owner || 'TBD'} | Due: ${f.dueDate || 'TBD'}`).join('\n')
    : '  (no overdue CAPAs)';

  const lessonsSummary = contextData.openLessons?.length
    ? contextData.openLessons.slice(0, 10).map(l => `  - [${l.category || '—'}] ${l.title} | Type: ${l.lessonType} | Status: ${l.status}`).join('\n')
    : '  (no open lessons)';

  return `${DEFAULT_SYSTEM_PROMPT}

## CURRENT CONTEXT
- User: ${user?.full_name || 'Unknown'} (${user?.email || ''}) | Role: ${user?.role || 'user'}
- Today: ${today} | Calendar Week: CW${cw}
- Active Project: ${project?.projectName || 'None'} | Industry: ${project?.projectType || 'Unspecified'} | Phase: ${project?.currentPhase || 'Unknown'} | Health: ${project?.healthScore || 'N/A'}/100

Tailor every recommendation to the ${project?.projectType || 'capital projects'} industry — reference its typical standards, risk profile and delivery practices.

## LIVE PROJECT DATA (use this in your responses)

### Recent Actions (last 10):
${actionSummary}

### Top Risks:
${riskSummary}

### Recent Change Requests:
${crSummary}

### Upcoming Milestones:
${milestoneSummary}

### Project Charter:
${charterSummary}

### Stakeholders:
${stakeholderSummary}

### RAID Log (Assumptions, Issues, Dependencies):
${raidSummary}

### Requirements (top 10):
${reqSummary}

### WBS Elements (top 10):
${wbsSummary}

### Brainiac Neural Graph (module map + connections):
${brainiacGraph}

### Release Handover Packages:
${turnoverSummary}

### Overdue CAPAs (audit findings past due, not closed):
${overdueCapaSummary}

### Open Lessons Learned:
${lessonsSummary}

---
Address the user as ${firstName}. Be direct, use the data above. You can trace cross-module impacts using the Brainiac graph above.`;
}

function getCalendarWeek() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now - start;
  const oneWeek = 604800000;
  return Math.ceil((diff / oneWeek) + (start.getDay() === 0 ? 1 : 0));
}

export const SLASH_COMMANDS = [
  { cmd: '/action', label: '/action [title]', hint: 'Quick create action item' },
  { cmd: '/cr', label: '/cr [title]', hint: 'Quick create change request' },
  { cmd: '/risk', label: '/risk [title]', hint: 'Quick create risk' },
  { cmd: '/status', label: '/status', hint: 'Project health summary' },
  { cmd: '/overdue', label: '/overdue', hint: 'List all overdue items' },
  { cmd: '/briefing', label: '/briefing', hint: 'Morning briefing' },
  { cmd: '/gate', label: '/gate [number]', hint: 'Gate readiness check' },
  { cmd: '/generate', label: '/generate [story]', hint: 'Create project + governance from story' },
  { cmd: '/help', label: '/help', hint: 'Show all commands' },
];

export const SMART_SUGGESTIONS = [
  "What's overdue right now?",
  "Give me a project health summary",
  "What should I focus on today?",
  "Any risks I should know about?",
  "Show me open change requests",
  "How are we tracking against milestones?",
  "Generate a new project with governance docs",
];

const GENERATE_KEYWORDS = [
  'generate a new project', 'create a new project', 'set up a project', 'setup a project',
  'create a project', 'new project', 'generate project', 'set up governance',
  'create governance', 'generate governance', 'build a project', 'start a new project',
];

export function detectGenerateIntent(text) {
  const lower = text.toLowerCase().trim();
  if (lower.startsWith('/generate')) {
    return { isGenerate: true, story: lower.replace(/^\/generate\s*/, '') };
  }
  for (const kw of GENERATE_KEYWORDS) {
    if (lower.includes(kw)) {
      return { isGenerate: true, story: text };
    }
  }
  // Long detailed project description (100+ chars) that reads like a project brief
  if (text.length > 200 && (lower.includes('project') || lower.includes('build') || lower.includes('factory') || lower.includes('facility'))) {
    return { isGenerate: true, story: text };
  }
  return { isGenerate: false, story: '' };
}