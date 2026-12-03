/* Shared sample data for the Elle prototype (Matters, Vault, Skills, Library, search, notifications).
   Everything here is fictional demo content. */
window.ELLE_DATA = (function () {
  var PHASES = {
    lit: ['Intake', 'Discovery', 'Briefing', 'Trial prep', 'Resolution'],
    con: ['Request', 'Draft', 'Redline', 'Approval', 'Signature'],
    reg: ['Intake', 'Investigation', 'Response', 'Review', 'Closed']
  };

  var matters = [
    { id: 'bruiser', name: 'Bruiser Capital v. Reese Inc.', client: 'Bruiser Capital', area: 'litigation', areaLabel: 'Litigation', lead: 'Sonia Roop',
      status: 'Discovery', cls: 'is-pending', phases: PHASES.lit, phase: 1, due: 'Oct 4', dueLabel: 'Discovery responses due', href: 'counsel.html', project: 'p1',
      summary: 'Responses 79% drafted. Two requests need your call on privilege.',
      brief: 'Discovery is on track for Oct 4. Elle has drafted responses to 41 of 52 requests and flagged two that may reach privileged communications. Reese’s latest production added 1,126 documents since Friday; the chronology agent has indexed 78% of them and found three emails that contradict the March timeline.',
      risks: ['Requests 17 and 33 may reach privileged communications — review before service.', 'Reese’s production arrived 6 days late. Consider reserving rights in the cover letter.'],
      tasks: [{ t: 'Draft responses to requests 1–52', who: 'Elle', done: false, note: '41 of 52 done' }, { t: 'Screen production for privilege', who: 'Elle', done: true }, { t: 'Review privilege flags (17, 33)', who: 'Sonia Roop', done: false }, { t: 'Approve final responses', who: 'Sarah Huntington', done: false }, { t: 'Serve responses', who: 'Sonia Roop', done: false }],
      agents: [{ name: 'Chronology builder', pct: 78, note: '878 of 1,126 new documents read' }, { name: 'Response drafter', pct: 79, note: '41 of 52 requests drafted' }],
      docs: ['Case Chronology.docx', 'Discovery Production Log.pdf', 'Draft Responses to RFPs.docx'] },
    { id: 'callahan', name: 'Callahan & Cross v. Windham Legal Group', client: 'Callahan & Cross', area: 'litigation', areaLabel: 'Litigation', lead: 'Sarah Miller',
      status: 'Briefing', cls: 'is-review', phases: PHASES.lit, phase: 2, due: 'Oct 11', dueLabel: 'Motion to compel — draft due', href: 'counsel.html', project: 'p2',
      summary: 'Motion to compel drafted. Elle added 3 internal precedents.',
      brief: 'The motion to compel is drafted and cites three precedents from the firm’s Library on sanctions for incomplete productions. Elle found that Windham’s meet-and-confer letter conceded the missing custodian files, which strengthens the motion. A citation check is running on the brief.',
      risks: ['Windham’s counsel has asked for a 14-day extension — the Oct 11 date may move.'],
      tasks: [{ t: 'Draft motion to compel', who: 'Elle', done: true }, { t: 'Citation check on brief', who: 'Elle', done: false, note: '62% verified' }, { t: 'Partner review of draft', who: 'Sarah Miller', done: false }, { t: 'File motion', who: 'Sarah Miller', done: false }],
      agents: [{ name: 'Citation check', pct: 62, note: '31 of 50 citations verified' }],
      docs: ['Issues List & Precedent Memo.docx', 'Motion to Compel — Draft 3.docx'] },
    { id: 'delta-ip', name: 'Delta Biosciences — IP Dispute', client: 'Delta Biosciences', area: 'ip', areaLabel: 'IP', lead: 'Sarah Huntington',
      status: 'Discovery', cls: 'is-pending', phases: PHASES.lit, phase: 1, due: 'Nov 1', dueLabel: 'Expert disclosures due', href: 'counsel.html', project: 'p3',
      summary: 'Ethical wall active. 3,902 documents indexed and searchable.',
      brief: 'All 3,902 documents are indexed. An ethical wall screens two attorneys who previously represented the counterparty; Elle enforces it on every search and answer. Expert disclosures are due Nov 1 and the technical expert’s draft report is the only item not yet started.',
      risks: ['Technical expert report not yet started with 30 days to disclosure.'],
      tasks: [{ t: 'Index and classify production', who: 'Elle', done: true }, { t: 'Identify candidate experts', who: 'Elle', done: true }, { t: 'Retain technical expert', who: 'Sarah Huntington', done: false }, { t: 'Serve expert disclosures', who: 'Sarah Huntington', done: false }],
      agents: [], docs: ['Patent Claim Chart.xlsx', 'Prior Art Summary.docx'] },
    { id: 'huntington', name: 'Huntington Industries — Compliance Inquiry', client: 'Huntington Industries', area: 'regulatory', areaLabel: 'Regulatory', lead: 'Diane Stromwell',
      status: 'Trial prep', cls: 'is-active', phases: PHASES.reg, phase: 3, due: 'Oct 20', dueLabel: 'Chronology due for trial prep', href: 'counsel.html', project: 'p4',
      summary: 'Chronology 62% built. Two witness gaps flagged.',
      brief: 'The regulator’s inquiry moved to review. Elle is building the chronology from 1,874 documents and has flagged two periods with no supporting documents (Feb–Mar 2024). The compliance review materials produced by three custodians are the strongest evidence of good faith.',
      risks: ['No documents found for Feb–Mar 2024 — consider asking the client for additional custodians.'],
      tasks: [{ t: 'Build chronology', who: 'Elle', done: false, note: '62% done' }, { t: 'Interview compliance lead', who: 'Diane Stromwell', done: true }, { t: 'Prepare response outline', who: 'Diane Stromwell', done: false }],
      agents: [{ name: 'Chronology builder', pct: 62, note: '1,162 of 1,874 documents read' }],
      docs: ['Inquiry Response Outline.docx', 'Compliance Review Index.xlsx'] },
    { id: 'msa', name: 'MSA Renewal — Chutney Beauty Supply', client: 'Chutney Beauty Supply', area: 'commercial', areaLabel: 'Commercial', lead: 'Margot Sinclair',
      status: 'Redlining', cls: 'is-pending', phases: PHASES.con, phase: 2, due: 'Oct 2', dueLabel: 'Redlines ready for review', href: 'contracts.html', project: 'p5',
      summary: 'Redlines v3 ready — 9 changes against the playbook.',
      brief: 'Elle compared the counterparty’s draft to the Commercial playbook and proposed 9 changes: 6 accepted fallbacks, 2 that need a partner call, and 1 clause with no precedent. The counterparty moved indemnification to a 2× fee cap, which is outside the standard position but inside the approved fallback.',
      risks: ['Indemnification cap at 2× annual fees is outside standard — approved fallback applies.'],
      tasks: [{ t: 'Redline against playbook', who: 'Elle', done: true }, { t: 'Approve redlines v3', who: 'Margot Sinclair', done: false }, { t: 'Send to counterparty', who: 'Margot Sinclair', done: false }],
      agents: [], docs: ['MSA Renewal — Redline v3.docx'] },
    { id: 'credit', name: 'Credit Agreement — Bruiser Capital', client: 'Bruiser Capital', area: 'commercial', areaLabel: 'Commercial', lead: 'Margot Sinclair',
      status: 'Risk review', cls: 'is-review', phases: PHASES.con, phase: 2, due: 'Oct 5', dueLabel: 'Risk flags need a decision', href: 'contracts.html', project: 'p5',
      summary: '3 risk flags — uncapped liability needs a partner call.',
      brief: 'Elle reviewed the $2.1M credit agreement and flagged three issues: uncapped liability in the guarantee, a cross-default trigger with a 5-day cure period, and a definition of "Material Adverse Effect" broader than the firm’s standard.',
      risks: ['Uncapped liability in guarantee (§9.2).', 'Cross-default trigger with 5-day cure period (§12.1).', '"Material Adverse Effect" definition broader than standard (§1.1).'],
      tasks: [{ t: 'Risk review of agreement', who: 'Elle', done: true }, { t: 'Decide on liability cap', who: 'Margot Sinclair', done: false }, { t: 'Negotiate cure period', who: 'Margot Sinclair', done: false }],
      agents: [], docs: ['Credit Agreement — Risk Summary.pdf'] },
    { id: 'licensing', name: 'Licensing Agreement — Windham Legal Group', client: 'Windham Legal Group', area: 'commercial', areaLabel: 'Commercial', lead: 'Margot Sinclair',
      status: 'Term extraction', cls: 'is-pending', phases: PHASES.con, phase: 1, due: 'Oct 8', dueLabel: 'Key terms summary due', href: 'contracts.html', project: 'p5',
      summary: 'Extracting key terms — 45% of the exhibits read.',
      brief: 'Elle is extracting parties, term, royalty structure and termination rights from the agreement and its 14 exhibits. Royalty tiers in Exhibit C conflict with the summary in the cover memo — flagged for review.',
      risks: ['Royalty tiers in Exhibit C conflict with the cover memo summary.'],
      tasks: [{ t: 'Extract key terms', who: 'Elle', done: false, note: '45% done' }, { t: 'Reconcile royalty tiers', who: 'Margot Sinclair', done: false }],
      agents: [{ name: 'Term extraction', pct: 45, note: '6 of 14 exhibits read' }], docs: ['Licensing Agreement.pdf'] },
    { id: 'nda', name: 'NDA — Delta Biosciences', client: 'Delta Biosciences', area: 'commercial', areaLabel: 'Commercial', lead: 'Enid Hoopes',
      status: 'Executed', cls: 'is-active', phases: PHASES.con, phase: 4, due: 'Sep 19', dueLabel: 'Signed', href: 'contracts.html', project: 'p5',
      summary: 'Signed Sep 19. One missing carve-out was added before signature.',
      brief: 'Executed on Sep 19. Elle flagged a missing carve-out for independently developed information; it was added in the final round. Stored in Vault and linked to the IP dispute matter.',
      risks: [], tasks: [{ t: 'Review against NDA playbook', who: 'Elle', done: true }, { t: 'Signature', who: 'Enid Hoopes', done: true }], agents: [], docs: ['NDA — Delta Biosciences (executed).pdf'] }
  ];

  var decisions = [
    { id: 'd1', title: 'Approve discovery responses', matter: 'bruiser', detail: '41 of 52 responses drafted by Elle',
      did: 'Elle drafted responses to 41 requests using the firm’s Discovery Response Drafter skill and the objections library.',
      why: 'Requests 17 and 33 are held back because they may reach privileged communications.',
      before: 'Response to Request 17: [not drafted — privilege review required]', after: 'Response to Request 17: Reese objects to this Request to the extent it seeks communications protected by the attorney-client privilege…' },
    { id: 'd2', title: 'Decide on uncapped liability', matter: 'credit', detail: 'Guarantee §9.2 is outside the playbook',
      did: 'Elle compared §9.2 to the Limitation of Liability playbook and found no cap on the guarantor’s exposure.',
      why: 'The playbook allows a cap of up to 2× the facility’s annual fees with partner approval.',
      before: 'The Guarantor’s liability under this Section shall not be limited.', after: 'The Guarantor’s aggregate liability under this Section shall not exceed two times the annual fees payable under the Facility.' },
    { id: 'd3', title: 'Approve redlines v3', matter: 'msa', detail: '9 changes against the Commercial playbook',
      did: 'Elle applied six approved fallbacks and proposed alternatives for three clauses.',
      why: 'The counterparty’s indemnification cap of 2× fees is outside standard but within the approved fallback.',
      before: 'Supplier’s total liability shall not exceed one (1) times the fees paid in the prior twelve months.', after: 'Supplier’s total liability shall not exceed two (2) times the fees paid in the prior twelve months, excluding liability arising from gross negligence.' },
    { id: 'd4', title: 'Approve privilege log entries', matter: 'bruiser', detail: '94 likely privileged documents logged by Elle',
      did: 'Elle screened 1,126 new documents for attorney involvement and drafted log entries for the 94 most likely to be privileged.',
      why: 'Seventeen documents are borderline and Elle held them back for a human call.',
      before: 'Log entry 88: [not drafted — needs attorney review]', after: 'Log entry 88: Email chain among counsel and client regarding settlement strategy; attorney-client privilege; withheld in full.' },
    { id: 'd5', title: 'Confirm key terms summary', matter: 'licensing', detail: 'Royalty tiers conflict with the cover memo',
      did: 'Elle extracted royalty tiers from Exhibit C and compared them with the cover memo’s summary.',
      why: 'The two disagree on the second royalty tier, so the summary can’t be finalized without a decision.',
      before: 'Tier 2: 4% of net sales above $5M (per cover memo).', after: 'Tier 2: 5% of net sales above $4M (per Exhibit C, which controls under §2.3).' }
  ];

  var projects = [
    { id: 'p1', name: 'Bruiser Capital v. Reese Inc.', docs: 2481, indexed: 100, updated: 'Today', wall: '', matter: 'bruiser', href: 'counsel.html',
      summary: 'Pleadings, written discovery and Reese’s production across three volumes. Emails make up most of the set, concentrated between March and June 2023.',
      types: [['Emails', 41], ['Production', 29], ['Contracts', 18], ['Pleadings', 12]], parties: ['Bruiser Capital', 'Reese Inc.', 'Hollis Partners'], range: 'Jan 2023 – Sep 2026',
      recent: [['Case Chronology.docx', '2h ago'], ['Discovery Production Log.pdf', 'Yesterday'], ['Draft Responses to RFPs.docx', 'Yesterday']] },
    { id: 'p2', name: 'Callahan & Cross v. Windham Legal Group', docs: 1326, indexed: 100, updated: 'Yesterday', wall: '', matter: 'callahan', href: 'counsel.html',
      summary: 'Briefing materials, meet-and-confer correspondence and the incomplete Windham production that is the subject of the motion to compel.',
      types: [['Correspondence', 38], ['Production', 34], ['Briefs', 16], ['Contracts', 12]], parties: ['Callahan & Cross', 'Windham Legal Group'], range: 'Mar 2024 – Sep 2026',
      recent: [['Issues List & Precedent Memo.docx', 'Yesterday'], ['Meet-and-Confer Letter.pdf', 'Sep 26']] },
    { id: 'p3', name: 'Delta Biosciences — IP Dispute', docs: 3902, indexed: 100, updated: '3 days ago', wall: 'Ethical wall', matter: 'delta-ip', href: 'counsel.html',
      summary: 'Patent filings, lab notebooks, prior-art references and correspondence. Two attorneys are screened from this project by an ethical wall.',
      types: [['Technical records', 44], ['Patent filings', 27], ['Correspondence', 21], ['Contracts', 8]], parties: ['Delta Biosciences', 'Northfield Labs'], range: '2019 – Sep 2026',
      recent: [['Patent Claim Chart.xlsx', '3 days ago'], ['Prior Art Summary.docx', '5 days ago']] },
    { id: 'p4', name: 'Huntington Industries — Compliance Inquiry', docs: 1874, indexed: 100, updated: 'Sep 24', wall: 'Restricted', matter: 'huntington', href: 'counsel.html',
      summary: 'Compliance review materials, policy documents and regulator correspondence. Access is restricted to the inquiry team.',
      types: [['Policies', 31], ['Emails', 36], ['Regulator correspondence', 19], ['Audit records', 14]], parties: ['Huntington Industries', 'State Regulator'], range: '2021 – Sep 2026',
      recent: [['Inquiry Response Outline.docx', 'Sep 24'], ['Compliance Review Index.xlsx', 'Sep 22']] },
    { id: 'p5', name: 'Executed contracts & templates', docs: 4615, indexed: 100, updated: 'Today', wall: '', matter: null, href: 'contracts.html',
      summary: 'Every executed agreement and approved template, with key terms extracted. Elle uses this project to answer questions across the whole contract portfolio.',
      types: [['Executed agreements', 58], ['Templates', 14], ['Amendments', 17], ['Exhibits', 11]], parties: ['Chutney Beauty Supply', 'Bruiser Capital', 'Windham Legal Group', 'Delta Biosciences'], range: '2016 – Sep 2026',
      recent: [['MSA Renewal — Redline v3.docx', 'Today'], ['NDA — Delta Biosciences (executed).pdf', 'Sep 19']] },
    { id: 'p6', name: 'Firm precedents', docs: 4042, indexed: 100, updated: 'Sep 28', wall: '', matter: null, href: 'library.html',
      summary: 'Briefs, memos and filings from closed matters, curated by the knowledge team. These feed the Library and are cited in Elle’s answers.',
      types: [['Briefs & motions', 46], ['Research memos', 28], ['Opinions', 16], ['Agreements', 10]], parties: ['Multiple clients'], range: '2008 – Sep 2026',
      recent: [['Spoliation Sanctions — Case Law Digest.docx', 'Sep 28']] },
    { id: 'p7', name: 'Windham — new production (Vol. 4)', docs: 812, indexed: 64, updated: 'Indexing now', wall: '', matter: 'callahan', href: 'counsel.html',
      summary: 'Fourth production volume received yesterday. Elle is still reading and classifying; searches will include indexed files as they finish.',
      types: [['Unclassified', 36], ['Emails', 40], ['Spreadsheets', 24]], parties: ['Windham Legal Group'], range: 'In progress', recent: [['Windham_Vol4_0001–0812.zip', 'Yesterday']] }
  ];

  var COLUMN_POOLS = {
    'Change of control': ['Consent required', 'Notice only', 'Termination right', 'Not addressed', 'Consent required'],
    'Assignment': ['Prior written consent', 'Free to affiliates', 'Prohibited', 'Consent not unreasonably withheld', 'Prior written consent'],
    'Governing law': ['Delaware', 'New York', 'California', 'Delaware', 'England & Wales'],
    'Indemnity cap': ['1× annual fees', '2× annual fees', 'Uncapped', '1× annual fees', '12 months’ fees'],
    'Termination notice': ['30 days', '60 days', '90 days', '30 days', '180 days'],
    'Auto-renewal': ['Yes — 12 months', 'No', 'Yes — 24 months', 'Yes — 12 months', 'No'],
    'Payment terms': ['Net 30', 'Net 45', 'Net 60', 'Net 30', 'Net 30'],
    'Confidentiality term': ['3 years', '5 years', 'Perpetual', '3 years', '2 years']
  };
  var DOC_POOLS = {
    p5: [['MSA Renewal', 'Chutney Beauty Supply'], ['Credit Agreement', 'Bruiser Capital'], ['Licensing Agreement', 'Windham Legal Group'], ['NDA', 'Delta Biosciences'], ['Vendor Agreement', 'Reese Inc.']],
    p1: [['Services Agreement', 'Reese Inc.'], ['Side Letter', 'Hollis Partners'], ['Supply Agreement', 'Reese Inc.'], ['Amendment No. 2', 'Reese Inc.'], ['Guarantee', 'Bruiser Capital']],
    p2: [['Engagement Letter', 'Callahan & Cross'], ['Services Agreement', 'Windham Legal Group'], ['Retention Agreement', 'Windham Legal Group'], ['Settlement Term Sheet', 'Callahan & Cross'], ['Confidentiality Agreement', 'Windham Legal Group']]
  };

  var reviews = [
    { id: 'r1', name: 'Change of control & assignment', project: 'p5', count: 24, updated: 'Today', columns: ['Change of control', 'Assignment', 'Termination notice', 'Indemnity cap'], rows: 5 },
    { id: 'r2', name: 'NDA positions', project: 'p5', count: 60, updated: 'Yesterday', columns: ['Confidentiality term', 'Governing law', 'Assignment'], rows: 5 },
    { id: 'r3', name: 'Windham production — key terms', project: 'p2', count: 38, updated: 'Sep 26', columns: ['Governing law', 'Payment terms', 'Auto-renewal'], rows: 5 }
  ];

  var auditEvents = [
    ['Sarah Huntington', 'Viewed', 'Case Chronology.docx', '2h ago'], ['Elle', 'Read (indexing)', 'Windham_Vol4_0001–0812.zip', '3h ago'],
    ['Sonia Roop', 'Downloaded', 'Discovery Production Log.pdf', 'Yesterday'], ['Margot Sinclair', 'Shared', 'MSA Renewal — Redline v3.docx', 'Yesterday'],
    ['Enid Hoopes', 'Access blocked — ethical wall', 'Delta Biosciences — IP Dispute', 'Sep 27'], ['Diane Stromwell', 'Viewed', 'Inquiry Response Outline.docx', 'Sep 24']
  ];
  var walls = [
    { name: 'Delta Biosciences — IP Dispute', screened: ['Enid Hoopes', 'Priya Natarajan'], reason: 'Prior representation of the counterparty', since: 'Aug 2026' },
    { name: 'Huntington Industries — Compliance Inquiry', screened: ['All attorneys outside the inquiry team'], reason: 'Regulatory confidentiality', since: 'Jun 2026' },
    { name: 'Project Lighthouse (M&A)', screened: ['Litigation group'], reason: 'Deal confidentiality', since: 'Sep 2026' }
  ];
  var connectors = [
    { name: 'iManage', note: 'Document management · syncs matters and walls', on: true },
    { name: 'SharePoint', note: 'Firm intranet and shared drives', on: true },
    { name: 'NetDocuments', note: 'Document management', on: false },
    { name: 'Outlook', note: 'Matter-related email', on: true },
    { name: 'Intapp', note: 'Conflicts and client matter intake', on: false }
  ];

  var skills = [
    { id: 'nda-review', name: 'NDA Review', group: 'firm', owner: 'Margot Sinclair', runs: 128, on: true, auto: 'When an NDA is added to Vault', vis: 'Whole firm',
      desc: 'Checks an NDA against the firm playbook and proposes fallback language for every deviation.',
      steps: ['Read the NDA and identify its type', 'Compare each clause to the NDA playbook', 'Flag deviations by severity', 'Propose fallback language from the Library', 'Summarize the result for the requester'],
      uses: ['Vault', 'Library · NDA Playbook'], result: 'Reviewed 11 pages. 2 deviations found: the carve-out for independently developed information is missing (high), and the term is 5 years against a 3-year standard (medium). Fallback language is attached.' },
    { id: 'redline', name: 'Contract Redline vs. Playbook', group: 'firm', owner: 'Margot Sinclair', runs: 214, on: true, auto: null, vis: 'Whole firm',
      desc: 'Redlines any agreement to the firm’s approved positions and explains each change.',
      steps: ['Read the agreement and map its clauses', 'Compare each clause to the Commercial playbook', 'Apply approved fallbacks as tracked changes', 'Explain every change in the margin', 'Summarize what needs a partner call'],
      uses: ['Vault', 'Library · Commercial playbooks'], result: 'Proposed 9 changes: 6 approved fallbacks applied, 2 need a partner call (indemnification, assignment), 1 clause has no precedent. Redline v4 is ready for review.' },
    { id: 'discovery', name: 'Discovery Response Drafter', group: 'firm', owner: 'Sonia Roop', runs: 63, on: true, auto: null, vis: 'Litigation group',
      desc: 'Drafts objections and responses to requests for production in the firm’s house style.',
      steps: ['Read each request and the pleadings', 'Search the production for responsive documents', 'Draft objections from the objections library', 'Flag requests that may reach privilege', 'Assemble the response document'],
      uses: ['Vault', 'Library · Objections library'], result: 'Drafted responses to 52 requests. 2 requests are held for privilege review. 46 responses cite responsive documents by Bates number.' },
    { id: 'privilege', name: 'Privilege Log Builder', group: 'firm', owner: 'Sonia Roop', runs: 41, on: false, auto: null, vis: 'Litigation group',
      desc: 'Flags privileged documents and drafts log entries in the court’s required format.',
      steps: ['Screen documents for attorney involvement', 'Classify privilege type', 'Draft log entries in the required format', 'List documents needing human review'],
      uses: ['Vault'], result: 'Screened 1,126 documents. 94 are likely privileged and have draft log entries; 17 need human review.' },
    { id: 'chronology', name: 'Case Chronology Builder', group: 'builtin', owner: 'Elle', runs: 97, on: true, auto: null, vis: 'Whole firm',
      desc: 'Builds a sourced timeline of events from a set of documents, with a cite for every entry.',
      steps: ['Read every document in scope', 'Extract dated events and people', 'Resolve conflicting dates', 'Build the timeline with cites', 'Highlight gaps and contradictions'],
      uses: ['Vault'], result: 'Built a chronology with 214 entries from 1,126 documents. 3 contradictions and 2 gaps (Feb–Mar 2024) are highlighted.' },
    { id: 'deposition', name: 'Deposition Summary', group: 'builtin', owner: 'Elle', runs: 52, on: true, auto: null, vis: 'Whole firm',
      desc: 'Summarizes testimony by topic with page-and-line citations and flags inconsistencies.',
      steps: ['Read the transcript', 'Group testimony by topic', 'Cite page and line for each point', 'Flag inconsistent statements'],
      uses: ['Vault'], result: 'Summarized a 212-page transcript into 9 topics. 2 statements conflict with prior testimony (pp. 44 and 131).' },
    { id: 'citation', name: 'Citation Check', group: 'builtin', owner: 'Elle', runs: 76, on: false, auto: null, vis: 'Whole firm',
      desc: 'Verifies every cite in a brief and flags overruled or superseded authority.',
      steps: ['Extract every citation', 'Verify each against connected case-law sources', 'Flag overruled or superseded authority', 'Report pin-cite errors'],
      uses: ['Library · Case law source'], result: 'Checked 50 citations. 47 verified, 2 pin-cite errors, 1 authority superseded by a later decision.' },
    { id: 'alert', name: 'Client Alert Writer', group: 'shared', owner: 'Diane Stromwell', runs: 29, on: true, auto: null, vis: 'Shared by Diane Stromwell',
      desc: 'Turns a regulatory update into a client-ready alert in the firm’s voice.',
      steps: ['Read the update and related guidance', 'Identify who is affected', 'Draft the alert in the firm’s voice', 'Add recommended actions'],
      uses: ['Library · Regulatory sources', 'Web'], result: 'Drafted a 1-page alert with a summary, 3 affected client groups and 4 recommended actions.' },
    { id: 'keyterms', name: 'Extract Key Terms', group: 'builtin', owner: 'Elle', runs: 188, on: true, auto: null, vis: 'Whole firm',
      desc: 'Pulls parties, dates, obligations, and value from any contract.',
      steps: ['Read the contract and exhibits', 'Extract parties, term and value', 'List obligations and deadlines', 'Cite the source of each term'],
      uses: ['Vault'], result: 'Extracted 23 key terms with cites, including 4 deadlines and 2 auto-renewal triggers.' },
    { id: 'clausedraft', name: 'Draft from Clause Library', group: 'firm', owner: 'Margot Sinclair', runs: 71, on: true, auto: null, vis: 'Whole firm',
      desc: 'Assembles a first draft from pre-approved clauses and templates.',
      steps: ['Understand the deal from your brief', 'Select approved clauses from the Library', 'Assemble the first draft', 'List open choices for your review'],
      uses: ['Library · Clause bank'], result: 'Assembled a 14-page first draft from 22 approved clauses. 5 open choices are listed for your review.' },
    { id: 'issueslist', name: 'Issues List Builder', group: 'builtin', owner: 'Elle', runs: 58, on: true, auto: null, vis: 'Whole firm',
      desc: 'Builds an issues list from the pleadings and key documents, ranked by importance.',
      steps: ['Read the pleadings and key documents', 'Identify disputed issues', 'Link each issue to supporting documents', 'Rank issues by importance'],
      uses: ['Vault'], result: 'Identified 14 issues, ranked by importance, each linked to supporting documents. 3 issues have no supporting evidence yet.' },
    { id: 'argument', name: 'Argument Support', group: 'builtin', owner: 'Elle', runs: 44, on: true, auto: null, vis: 'Whole firm',
      desc: 'Finds supporting authority and evidence for an argument and drafts the section.',
      steps: ['Understand the argument', 'Search the Library and case law for authority', 'Find supporting evidence in Vault', 'Draft the section with citations'],
      uses: ['Vault', 'Library \u00b7 Case law source'], result: 'Found 6 supporting authorities and 9 supporting documents. A draft section with citations is ready for review.' },
    { id: 'docdiscovery', name: 'Document Discovery', group: 'builtin', owner: 'Elle', runs: 83, on: true, auto: null, vis: 'Whole firm',
      desc: 'Searches a production for documents responsive to an issue and ranks them.',
      steps: ['Understand the issue', 'Search the production', 'Rank documents by relevance', 'Summarize the top documents'],
      uses: ['Vault'], result: 'Ranked 312 responsive documents. The top 12 are summarized, and 3 look important to the March timeline.' },
    { id: 'creditreview', name: 'Credit Agreement Risk Review', group: 'firm', owner: 'Margot Sinclair', runs: 34, on: true, auto: null, vis: 'Whole firm',
      desc: 'Surfaces risk flags across covenants, conditions, and definitions.',
      steps: ['Read the agreement and schedules', 'Check covenants and conditions', 'Compare definitions to firm standards', 'Rank risks by severity'],
      uses: ['Vault', 'Library · Finance playbook'], result: 'Found 3 risks: uncapped guarantee liability (high), cross-default cure period of 5 days (medium), broad MAE definition (medium).' }
  ];

  var skillTemplates = [
    { name: 'Closing Checklist Builder', desc: 'Builds a closing checklist from the deal documents and tracks open items.' },
    { name: 'Lease Abstract', desc: 'Extracts rent, term, options and restrictions from a commercial lease.' },
    { name: 'Witness Prep Outline', desc: 'Drafts an outline of likely questions from the witness’s documents.' },
    { name: 'Regulatory Change Tracker', desc: 'Watches connected sources and flags changes that affect your clients.' },
    { name: 'Board Minutes Drafter', desc: 'Drafts minutes from a recording or notes in the firm’s format.' },
    { name: 'Contract Summary for Business', desc: 'Turns a contract into a one-page plain-language summary.' }
  ];

  var suggestions = [
    { id: 'sg1', text: 'You’ve asked for a client-ready summary of a discovery ruling five times this month using nearly the same steps.', prompt: 'Summarize a discovery ruling for the client: what was decided, what it means for the matter, and recommended next steps. Keep it to one page in plain language.' },
    { id: 'sg2', text: 'Three colleagues edited the same redline checklist in Vault this week.', prompt: 'Apply our redline checklist to any agreement: check term, termination, assignment, indemnification and governing law, then list what needs a partner call.' }
  ];

  var recentRuns = [
    { skill: 'nda-review', who: 'Sarah Huntington', what: 'Delta Biosciences NDA', out: '2 deviations flagged', when: '1h ago' },
    { skill: 'chronology', who: 'Sonia Roop', what: 'Bruiser Capital v. Reese Inc.', out: '214 entries from 1,126 documents', when: 'Yesterday' },
    { skill: 'redline', who: 'Margot Sinclair', what: 'MSA Renewal', out: '9 changes proposed', when: 'Sep 27' }
  ];

  var resources = [
    { id: 'mutual-nda', title: 'Mutual NDA — Firm Standard', type: 'template', typeLabel: 'Template', area: 'Commercial', updated: 'Jul 2026', cited: 60, owner: 'Margot Sinclair', status: 'Current', jur: 'US · Delaware law',
      excerpt: '“Confidential Information” means all non-public information disclosed by either party, in any form, that is marked confidential or would reasonably be understood to be confidential. It excludes information that is independently developed without use of the other party’s Confidential Information.', used: ['nda', 'bruiser'] },
    { id: 'nda-playbook', title: 'NDA Playbook', type: 'playbook', typeLabel: 'Playbook', area: 'Commercial', updated: 'Jul 2026', cited: 128, owner: 'Margot Sinclair', status: 'Current', jur: 'US', rules: 14,
      excerpt: 'Standard term: 3 years. Fallback: up to 5 years for trade secrets. Required carve-outs: public information, independent development, prior knowledge, compelled disclosure. Never agree to perpetual terms for non-trade-secret information.', used: ['nda'] },
    { id: 'indemnification', title: 'Indemnification — Standard & Fallback Positions', type: 'playbook', typeLabel: 'Playbook', area: 'Commercial', updated: 'Aug 2026', cited: 51, owner: 'Margot Sinclair', status: 'Needs review', jur: 'US', rules: 9,
      excerpt: 'Standard: mutual indemnity capped at 1× annual fees. Fallback: up to 2× annual fees with partner approval. Carve-outs from the cap: gross negligence, wilful misconduct, breach of confidentiality. Never agree to uncapped indemnity without General Counsel sign-off.', used: ['msa', 'credit'] },
    { id: 'lol', title: 'Limitation of Liability Playbook', type: 'playbook', typeLabel: 'Playbook', area: 'Commercial', updated: 'Aug 2026', cited: 34, owner: 'Margot Sinclair', status: 'Current', jur: 'US', rules: 7,
      excerpt: 'Exclude indirect and consequential damages for both parties. Cap direct damages at 12 months’ fees. Guarantees require a negotiated cap; flag any unlimited exposure to a partner.', used: ['credit'] },
    { id: 'motion-compel', title: 'Motion to Compel — Template', type: 'template', typeLabel: 'Template', area: 'Litigation', updated: 'Jul 2026', cited: 27, owner: 'Sarah Miller', status: 'Current', jur: 'US federal',
      excerpt: 'Plaintiff respectfully moves for an order compelling Defendant to produce documents responsive to Requests for Production Nos. [__]. The parties conferred in good faith on [date] and were unable to resolve the dispute.', used: ['callahan'] },
    { id: 'depo-notice', title: 'Notice of Deposition — Template', type: 'template', typeLabel: 'Template', area: 'Litigation', updated: 'Jun 2026', cited: 19, owner: 'Sonia Roop', status: 'Current', jur: 'US federal',
      excerpt: 'PLEASE TAKE NOTICE that Plaintiff will take the deposition of [deponent] on [date] at [time], at [location], before a certified court reporter.', used: ['bruiser'] },
    { id: 'trade-secret', title: 'Trade Secret Misappropriation — Precedent Set', type: 'precedent', typeLabel: 'Precedent', area: 'IP', updated: 'Sep 2026', cited: 23, owner: 'Sarah Huntington', status: 'Current', jur: 'US federal',
      excerpt: 'A set of 14 firm filings and 6 internal memos covering identification of trade secrets with reasonable particularity, reasonable-measures evidence and injunctive relief standards.', used: ['delta-ip'] },
    { id: 'coc-memo', title: 'Change-of-Control Provisions — Research Memo', type: 'research', typeLabel: 'Research memo', area: 'Commercial', updated: 'Sep 2026', cited: 12, owner: 'Enid Hoopes', status: 'Current', jur: 'US',
      excerpt: 'Summarizes how courts treat anti-assignment and change-of-control provisions in reverse triangular mergers and which drafting choices avoid unintended consent requirements.', used: ['licensing'] },
    { id: 'spoliation', title: 'Spoliation Sanctions — Case Law Digest', type: 'research', typeLabel: 'Research memo', area: 'Litigation', updated: 'Aug 2026', cited: 15, owner: 'Sarah Miller', status: 'Current', jur: 'US federal',
      excerpt: 'Digest of decisions on adverse-inference instructions and monetary sanctions for failure to preserve electronically stored information, organized by culpability standard.', used: ['callahan', 'bruiser'] },
    { id: 'reg-checklist', title: 'Regulatory Inquiry Response Checklist', type: 'playbook', typeLabel: 'Playbook', area: 'Regulatory', updated: 'May 2026', cited: 9, owner: 'Diane Stromwell', status: 'Needs review', jur: 'US', rules: 11,
      excerpt: 'Preserve documents, designate a single point of contact, assess privilege before production, and prepare a chronology before the first substantive response.', used: ['huntington'] },
    { id: 'clause-gov', title: 'Governing Law — Delaware', type: 'clause', typeLabel: 'Clause', area: 'Commercial', updated: 'Jun 2026', cited: 48, owner: 'Margot Sinclair', status: 'Current', jur: 'US · Delaware',
      excerpt: 'This Agreement shall be governed by and construed in accordance with the laws of the State of Delaware, without regard to its conflict of laws principles.', used: ['msa', 'licensing'] },
    { id: 'clause-term', title: 'Termination for Convenience', type: 'clause', typeLabel: 'Clause', area: 'Commercial', updated: 'Jul 2026', cited: 31, owner: 'Margot Sinclair', status: 'Current', jur: 'US',
      excerpt: 'Either party may terminate this Agreement for any reason on sixty (60) days’ written notice to the other party.', used: ['msa'] }
  ];

  var librarySuggestions = [
    { id: 'ls1', title: 'Indemnity cap agreed in MSA Renewal', kind: 'playbook', source: 'MSA Renewal — Chutney Beauty Supply',
      why: 'The agreed position differs from the playbook and has now been accepted in 3 deals this quarter.',
      before: 'Fallback: up to 2× annual fees with partner approval.', after: 'Fallback: up to 2× annual fees, excluding gross negligence — partner approval not required below $250K.', target: 'Indemnification — Standard & Fallback Positions' },
    { id: 'ls2', title: 'Spoliation motion from Bruiser Capital v. Reese', kind: 'precedent', source: 'Bruiser Capital v. Reese Inc.',
      why: 'A 14-page filing cited four times in the last month’s drafts and not yet in the Library.', before: '', after: '', target: 'Precedents' },
    { id: 'ls3', title: 'Change-of-control clause from the Delta NDA', kind: 'clause', source: 'NDA — Delta Biosciences',
      why: 'A negotiated clause that is cleaner than the current Library version.', before: '', after: '', target: 'Clause bank' }
  ];

  var sources = [
    { name: 'Case law — US federal & state', note: 'Opinions and dockets · updated daily', on: true },
    { name: 'Statutes & regulations', note: 'Federal and 50-state code', on: true },
    { name: 'Regulatory guidance', note: 'Agency releases and no-action letters', on: true },
    { name: 'Firm DMS (iManage)', note: 'Your firm’s documents and precedents', on: true },
    { name: 'SEC filings', note: 'EDGAR — filings and exhibits', on: false }
  ];

  var notifications = [
    { id: 'n1', text: 'Elle finished redlines v3 for MSA Renewal — 9 changes ready for review.', when: '12m ago', matter: 'msa' },
    { id: 'n2', text: 'Two discovery requests may reach privileged communications in Bruiser Capital v. Reese Inc.', when: '1h ago', matter: 'bruiser' },
    { id: 'n3', text: 'Windham production Vol. 4 is 64% indexed.', when: '2h ago', href: 'vault.html' },
    { id: 'n4', text: 'Diane Stromwell shared the skill Client Alert Writer with you.', when: 'Yesterday', href: 'skills.html' },
    { id: 'n5', text: 'Indemnification playbook has 3 positions that may be out of date.', when: 'Yesterday', href: 'library.html' }
  ];

  var pages = [
    { label: 'Home', sub: 'Page', href: 'index.html' }, { label: 'Elle Assistant', sub: 'Page', href: 'assistant.html' },
    { label: 'Elle Contracts', sub: 'Page', href: 'contracts.html' }, { label: 'Elle Counsel', sub: 'Page', href: 'counsel.html' },
    { label: 'Matters', sub: 'Page', href: 'matters.html' }, { label: 'Vault', sub: 'Page', href: 'vault.html' },
    { label: 'Skills', sub: 'Page', href: 'skills.html' }, { label: 'Library', sub: 'Page', href: 'library.html' }
  ];

  var handled = [];
  return { matters: matters, decisions: decisions, handled: handled, projects: projects, reviews: reviews, COLUMN_POOLS: COLUMN_POOLS, DOC_POOLS: DOC_POOLS,
    auditEvents: auditEvents, walls: walls, connectors: connectors, skills: skills, skillTemplates: skillTemplates, suggestions: suggestions,
    recentRuns: recentRuns, resources: resources, librarySuggestions: librarySuggestions, sources: sources, notifications: notifications, pages: pages };
})();
