// Stage-gate definitions for IT / software delivery, with readiness items per department.
// Every gate lists the departments that must sign off, so each function knows its own obligations.

export const GATE_DEFS = [
  {
    number: 0,
    name: 'QG0 — Opportunity',
    departments: [
      { name: 'PMO / Governance', items: ['Opportunity registered in the portfolio backlog', 'Gate entry criteria and governance route confirmed', 'Sponsor and accountable owner named', 'Complexity and delivery risk rated'] },
      { name: 'Business & Product', items: ['Business problem and value hypothesis documented', 'Affected business capabilities and user groups identified', 'Fit with the company end solution confirmed', 'High-level success measures agreed'] },
      { name: 'Enterprise Architecture', items: ['Preliminary solution options identified', 'Reuse of existing platforms and services assessed', 'Architecture principles and standards noted'] },
      { name: 'Finance & Commercial', items: ['Order-of-magnitude budget range identified', 'Benefit outline (NPV / IRR direction) drafted', 'Funding route and approval threshold identified'] },
      { name: 'Procurement & Vendor', items: ['Buy vs. build position considered', 'Existing framework contracts screened for reuse'] },
      { name: 'Security, Risk & Compliance', items: ['Initial regulatory and compliance screening done', 'Data classification at high level (PII / financial)', 'Top strategic risks captured in the risk register'] },
      { name: 'Legal & Privacy', items: ['NDA and data-sharing requirements identified'] },
      { name: 'Change & Adoption', items: ['Stakeholder map and change impact outline created'] },
    ],
  },
  {
    number: 1,
    name: 'QG1 — Concept',
    departments: [
      { name: 'PMO / Governance', items: ['Concept phase plan and gate calendar agreed', 'Steering committee and decision bodies named', 'Assumptions, dependencies and constraints logged', 'Initial RAID log established'] },
      { name: 'Business & Product', items: ['Business requirements captured at capability level', 'User journeys and personas drafted', 'Acceptance criteria framework agreed with business owner'] },
      { name: 'Enterprise Architecture', items: ['Target architecture concept and platform shortlist', 'Integration landscape and data flows at concept level', 'Non-functional requirements baseline (performance, availability, DR)', 'Technology standards exceptions raised'] },
      { name: 'Delivery & Engineering', items: ['Delivery approach (agile / waterfall / hybrid) proposed', 'Release and environment strategy outlined'] },
      { name: 'Data & Integration', items: ['Source systems and master data owners identified', 'Data migration scope and volume estimated'] },
      { name: 'QA & Testing', items: ['Quality strategy outline and test levels defined', 'Entry and exit criteria approach agreed'] },
      { name: 'Security, Risk & Compliance', items: ['High-level threat and risk assessment', 'Identity and access approach sketched', 'Vendor security due diligence started'] },
      { name: 'Finance & Commercial', items: ['Rough order of magnitude estimate (±50%)', 'Benefit model v1 with stated assumptions', 'Capex / opex split drafted'] },
      { name: 'Procurement & Vendor', items: ['Sourcing strategy and tender route chosen'] },
      { name: 'Legal & Privacy', items: ['Contracting model considered (fixed price / time & material)', 'Data processing agreement needs identified'] },
      { name: 'Change & Adoption', items: ['Change impact assessment v1', 'Training needs identified at concept level'] },
    ],
  },
  {
    number: 2,
    name: 'QG2 — Solution Design Complete',
    departments: [
      { name: 'PMO / Governance', items: ['Project charter approved and baselined', 'Design review minutes and actions closed', 'RAID log current and reviewed with sponsor', 'Gate evidence pack assembled'] },
      { name: 'Business & Product', items: ['Functional specification signed off', 'Process maps and user stories complete', 'Reporting and KPI requirements agreed'] },
      { name: 'Enterprise Architecture', items: ['Solution architecture document signed off', 'Architecture board / design authority approval', 'Interface catalogue complete with contracts', 'Technology lifecycle and roadmap alignment confirmed', 'Disaster recovery design agreed'] },
      { name: 'Delivery & Engineering', items: ['Detailed work breakdown and delivery plan', 'Detailed estimate ±20% approved', 'Resource plan and skill mix confirmed', 'CI/CD and DevOps approach defined', 'Definition of Done and coding standards agreed'] },
      { name: 'Data & Integration', items: ['Data model and data dictionary complete', 'Integration design and API specifications signed off', 'Data migration and cutover strategy drafted', 'Data quality rules and cleansing plan agreed'] },
      { name: 'QA & Testing', items: ['Test strategy and master test plan approved', 'Test environments and test data plan', 'Automation approach and tooling selected', 'Requirement-to-test traceability matrix drafted'] },
      { name: 'Security, Risk & Compliance', items: ['Security architecture and control design reviewed', 'Privacy impact assessment (DPIA) completed', 'Penetration test scope agreed', 'Segregation of duties design confirmed'] },
      { name: 'Infrastructure & Cloud Ops', items: ['Environment sizing and hosting design', 'Licences and capacity requirements confirmed'] },
      { name: 'Finance & Commercial', items: ['Cost model and budget baseline approved', 'Funding secured for design and build', 'Business case v2 with cash flow profile'] },
      { name: 'Procurement & Vendor', items: ['Vendor selection complete and contracts drafted', 'Statement of work and SLAs agreed'] },
      { name: 'Legal & Privacy', items: ['Contract approval to proceed obtained', 'Data processing agreement executed', 'IP and licensing terms cleared'] },
      { name: 'Change & Adoption', items: ['Stakeholder engagement and communication plan', 'Training strategy and curriculum outline'] },
    ],
  },
  {
    number: 3,
    name: 'QG3 — Solution Approval',
    departments: [
      { name: 'PMO / Governance', items: ['Gate pack circulated to the decision body', 'Dependencies on other projects confirmed and accepted', 'Delivery roadmap and benefits baseline published'] },
      { name: 'Business & Product', items: ['Business owner sign-off on scope and benefits', 'Acceptance criteria baselined'] },
      { name: 'Enterprise Architecture', items: ['Architecture compliance confirmation', 'Technical debt and exit plan accepted'] },
      { name: 'Delivery & Engineering', items: ['Delivery plan approved and resources committed', 'Key roles appointed (PM, tech lead, BA, QA lead)'] },
      { name: 'Data & Integration', items: ['Data ownership and stewardship agreed'] },
      { name: 'QA & Testing', items: ['Quality plan and test budget approved'] },
      { name: 'Security, Risk & Compliance', items: ['Residual risk acceptance signed off', 'Compliance obligations mapped to controls'] },
      { name: 'Finance & Commercial', items: ['NPV / IRR targets met and funding released', 'Budget released to cost centres and WBS'] },
      { name: 'Procurement & Vendor', items: ['Purchase orders and contract commitments approved'] },
      { name: 'Legal & Privacy', items: ['Regulatory approvals identified with named owners', 'Contract execution complete'] },
      { name: 'Change & Adoption', items: ['Change readiness baseline and adoption targets set'] },
    ],
  },
  {
    number: 4,
    name: 'QG4 — Setup & Resourcing',
    departments: [
      { name: 'PMO / Governance', items: ['Charter and governance calendar in place', 'Baseline schedule and cost approved', 'Status reporting and escalation route live', 'Stage plan and gate dates confirmed'] },
      { name: 'Business & Product', items: ['Product owner assigned and available', 'Backlog groomed and prioritised for the first increment'] },
      { name: 'Enterprise Architecture', items: ['Architecture runway and guardrails published', 'Design review cadence scheduled'] },
      { name: 'Delivery & Engineering', items: ['Team mobilised and onboarding complete', 'Ways of working and tooling configured', 'Development environments provisioned', 'Iteration 0 / backlog baseline complete'] },
      { name: 'Data & Integration', items: ['Data access, interfaces and credentials secured', 'Integration environments connected'] },
      { name: 'QA & Testing', items: ['Test environments, data and tools ready', 'Test plan walkthrough completed with delivery'] },
      { name: 'Security, Risk & Compliance', items: ['Access provisioned on least-privilege basis', 'Security requirements embedded in Definition of Done', 'Team security awareness completed'] },
      { name: 'Infrastructure & Cloud Ops', items: ['Cloud subscriptions and licences active', 'Monitoring, backup and DR configured', 'Network and VPN access granted'] },
      { name: 'Finance & Commercial', items: ['Budget allocated to WBS and cost centres', 'Invoice and accrual process established'] },
      { name: 'Procurement & Vendor', items: ['Vendors onboarded and SLAs in force'] },
      { name: 'Legal & Privacy', items: ['Contract repository and obligations register created'] },
      { name: 'Change & Adoption', items: ['Communication plan launched', 'Change champion network mobilised'] },
    ],
  },
  {
    number: 5,
    name: 'QG5 — Build & Integration',
    departments: [
      { name: 'PMO / Governance', items: ['Progress and earned value tracking live', 'Change control board operating', 'Risks and issues reviewed weekly', 'Gate evidence being collected continuously'] },
      { name: 'Business & Product', items: ['Backlog refinement and demo cadence maintained', 'Scope changes approved through the CCB', 'Benefits tracking baseline updated'] },
      { name: 'Enterprise Architecture', items: ['Design decisions recorded as ADRs', 'Architecture conformance reviews passed', 'Technical debt register maintained'] },
      { name: 'Delivery & Engineering', items: ['Core platform configured per design', 'Code reviews enforced on every change', 'Unit test coverage meets threshold', 'Build pipeline green and automated', 'Static code analysis clean'] },
      { name: 'Data & Integration', items: ['Key integrations built and unit-tested', 'Migration scripts developed and dry-run executed', 'Data quality dashboards live'] },
      { name: 'QA & Testing', items: ['System and integration testing in execution', 'Defects triaged with agreed severity model', 'Regression suite automated and running'] },
      { name: 'Security, Risk & Compliance', items: ['Security controls implemented (auth, encryption, logging)', 'Vulnerability scans clean in pipeline', 'Secrets and key management in place'] },
      { name: 'Infrastructure & Cloud Ops', items: ['Environments stable and monitored', 'Performance baseline established', 'Backup and restore tested'] },
      { name: 'Finance & Commercial', items: ['Cost-to-complete forecast updated', 'Vendor invoices reconciled against milestones'] },
      { name: 'Procurement & Vendor', items: ['Vendor deliverables accepted against SLA'] },
      { name: 'Change & Adoption', items: ['Impact assessment refreshed from the design', 'Training material development started'] },
    ],
  },
  {
    number: 6,
    name: 'QG6 — Test & Validate',
    departments: [
      { name: 'PMO / Governance', items: ['Test phase exit criteria agreed', 'Gate review scheduled with the decision body', 'Open defects, risks and issues reviewed'] },
      { name: 'Business & Product', items: ['UAT completed and signed off by the business', 'Business readiness confirmed', 'Acceptance criteria and benefits validated'] },
      { name: 'Enterprise Architecture', items: ['Solution meets non-functional requirements', 'Technical acceptance and operations handover design agreed'] },
      { name: 'Delivery & Engineering', items: ['Critical and high defects closed', 'Performance and load tests passed', 'Cutover and release plan approved', 'Rollback plan tested'] },
      { name: 'Data & Integration', items: ['Migration rehearsals successful', 'Data reconciliation signed off', 'End-to-end interface verification complete'] },
      { name: 'QA & Testing', items: ['Test summary report issued', 'Defect trend and quality metrics within threshold', 'Regression cycle passed on the release candidate', 'Non-functional test evidence filed'] },
      { name: 'Security, Risk & Compliance', items: ['Penetration test completed; findings remediated or accepted', 'Role and access testing complete', 'Compliance evidence collected for audit'] },
      { name: 'Infrastructure & Cloud Ops', items: ['Production environment ready and hardened', 'Monitoring and alerting verified', 'DR and failover tested'] },
      { name: 'Finance & Commercial', items: ['Budget vs. actual reviewed before go-live', 'Business case revalidated'] },
      { name: 'Legal & Privacy', items: ['Data protection checks completed before go-live', 'Records retention configured'] },
      { name: 'Change & Adoption', items: ['User training delivered and attendance tracked', 'Go-live communication and support model announced', 'Hypercare and adoption plan agreed'] },
    ],
  },
  {
    number: 7,
    name: 'QG7 — Live Operations',
    departments: [
      { name: 'PMO / Governance', items: ['Closure report and lessons learned documented', 'Benefits realised and reported to sponsor', 'Governance artefacts archived', 'Post-implementation review scheduled'] },
      { name: 'Business & Product', items: ['Business KPIs and adoption targets met', 'Enhancement backlog handed to the product owner'] },
      { name: 'Enterprise Architecture', items: ['Solution aligned with the target architecture', 'Technical debt and roadmap captured'] },
      { name: 'Delivery & Engineering', items: ['Final release deployed and verified', 'Runbooks and support documentation complete', 'Code and assets handed to operations'] },
      { name: 'Data & Integration', items: ['Production data ownership transferred', 'Data retention and archiving active'] },
      { name: 'QA & Testing', items: ['Post-go-live verification complete', 'Defect escape analysis done'] },
      { name: 'Security, Risk & Compliance', items: ['Security monitoring and SOC handover complete', 'Residual risks accepted and logged', 'Periodic access recertification scheduled'] },
      { name: 'Infrastructure & Cloud Ops', items: ['SLAs and monitoring in operation', 'Capacity plan and cost optimisation active'] },
      { name: 'Finance & Commercial', items: ['Final cost reconciliation and asset capitalisation', 'Vendor final invoices settled'] },
      { name: 'Procurement & Vendor', items: ['Contracts closed or transitioned to support', 'Vendor performance review completed'] },
      { name: 'Legal & Privacy', items: ['Contract obligations and exit plan recorded'] },
      { name: 'Change & Adoption', items: ['Hypercare exit confirmed', 'Adoption and training effectiveness measured'] },
    ],
  },
];

const slug = (value) => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Flat default checklist for one gate, each item carrying its department.
export function defaultChecklist(def) {
  return def.departments.flatMap((dept) =>
    dept.items.map((text, idx) => ({
      id: `${def.number}-${slug(dept.name)}-${idx}`,
      dept: dept.name,
      text,
      checked: false,
    }))
  );
}

// Overlay saved tick states onto the current definition, keeping any custom items
// (e.g. added by the AI optimiser) that no longer exist in the definition.
export function mergeChecklist(def, savedJson) {
  let saved = [];
  if (savedJson) {
    try {
      const parsed = JSON.parse(savedJson);
      if (Array.isArray(parsed)) saved = parsed;
    } catch { /* keep defaults */ }
  }
  const byId = new Map(saved.map((i) => [i.id, i]));
  const byText = new Map(saved.map((i) => [i.text, i]));
  // Items seeded by the old short checklist ("<gate>-<index>") are superseded by the department lists.
  const isLegacySeed = (item) => /^\d+-\d+$/.test(String(item.id || ''));

  const merged = defaultChecklist(def).map((item) => {
    const hit = byId.get(item.id) || byText.get(item.text);
    return hit ? { ...item, checked: !!hit.checked } : item;
  });

  saved.forEach((item) => {
    if (isLegacySeed(item)) return;
    const known = merged.some((m) => m.id === item.id || m.text === item.text);
    if (!known) merged.push({ ...item, dept: item.dept || 'Additional Items' });
  });

  return merged;
}