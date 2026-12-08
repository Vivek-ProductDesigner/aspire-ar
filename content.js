// All on-screen copy lives here. Lines marked DRAFT are new and need sign-off.
export const TIERS = [
  { id:'mine', X:260, kicker:'TIER-3 · THE MINE', name:'The mine', outcome:'Hear the mine before the line.', agent:'DataFlo',
    how:['Tier-3 signals (output, weather, shipments) land in one record.', 'DataFlo flags a slip weeks before it reaches your line.'] /*DRAFT*/ },
  { id:'port', X:670, kicker:'INBOUND · THE PORT', name:'The port', outcome:'Imports cleared on documents.', agent:'DocFlo',
    how:['Bills of lading, invoices and packing lists are read on arrival.', 'DocFlo matches them to the PO, so clearance runs on documents, not follow-ups.'] /*DRAFT*/,
    proof:'Invoices read straight into the ERP · ~99% accuracy in production' },
  { id:'sup', X:1050, kicker:'TIER-2 · SUPPLIERS', name:'Suppliers', outcome:'Every supplier connected.', agent:'⦃param⦄ datalake protocol',
    how:['Each supplier shares POs, ASNs and stock on the datalake protocol.', 'One governed record across enterprises, not spreadsheets by email.'] /*DRAFT*/ },
  { id:'t1', X:1410, kicker:'TIER-1 · AUMOVIO', name:'Aumovio', outcome:'10 SMT lines planned daily.', agent:'DataFlo',
    how:['Demand, stock and line capacity in one view.', 'Agents draft the plan for 10 SMT lines every day; planners approve.'] /*DRAFT*/ },
  { id:'plant', X:1900, kicker:'THE PLANT · RESILIENCE TOWER', name:'The plant', outcome:'Know which line stops, and why.', agent:'Beyond ontology', hot:true,
    how:['A knowledge graph discovered from your systems links every part to every line.', 'When a tier slips, the Resilience Tower shows which line stops, when, and why.'] /*DRAFT*/ },
  { id:'log', X:2365, kicker:'LOGISTICS · BOSCH', name:'Logistics', outcome:'The freight bill writes itself.', agent:'DocFlo',
    how:['Shipments tracked live, routes optimised.', 'Delivery proofs become the freight bill, with no re-keying.'] /*2nd line DRAFT*/,
    proof:'Bosch · warranty calls on-script and on record · VoiceFlo' },
  { id:'deal', X:2750, kicker:'DEALERS · MARUTI SUZUKI', name:'Dealers', outcome:'Every dealer call, a next action.', agent:'VoiceFlo',
    how:['Every dealer call is captured and on record.', 'VoiceFlo turns it into a next action in the system.'] /*DRAFT*/,
    proof:'Maruti Suzuki · Java Struts to Spring Boot, file by file · Days, not quarters · CodeFlo' },
];

export const LAYERS = [
  ['floforward.ai', 'compiles requirements into the running app'],
  ['ai/studio', 'governed agents, bounded reasoning, sources on every answer'],
  ['Beyond ontology', 'a knowledge graph discovered from your systems'],
  ['⦃param⦄ datalake protocol', 'one governed record across enterprises'],
];

export const AGENTS = [['DocFlo','documents'],['DataFlo','data'],['VoiceFlo','voice'],['CodeFlo','legacy code']];

export const CHAPTERS = [
  { kind:'intro', title:'See every tier. Act before the line stops.', body:'Governed AI for the auto value chain.' },
  { kind:'flow',  title:'Every tier of the car, one graph.', body:'One record, from your partners to your plant floor.' },
  ...TIERS.map((t,i) => ({ kind:'tier', tier:i })),
  { kind:'alert', title:'Hear the mine before the line.', body:'Know which line stops, and why.' },
  { kind:'layers', title:'Under every use case: four layers we built.' },
  { kind:'agents', title:'Four agents', body:'floforward.ai compiles your requirements into running apps. ai/studio agents do the work inside them, on your cloud, under your keys.' },
  { kind:'cta', title:'Bring one workflow.', body:'paramai.studio · floforward.ai',
    proof:['Maruti Suzuki Innovation Programme · cohort 3 winner','Nasscom Emerge 50','ISO 27001 certified','3 patents filed'] },
];
