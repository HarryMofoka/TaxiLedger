import {
  ActivityEvent,
  AssociationProfile,
  Contribution,
  Operator,
} from '../types/ledger';

// ============================================================================
// Preserved Landing Page Data Exports (used by PhoneMockup & LandingPage)
// ============================================================================

export interface ContributionRecord {
  id: string;
  plate: string;
  operatorName: string;
  amountZar: number;
  status: 'Confirmed' | 'Pending';
  timestamp: string;
  txHash: string;
  blockNumber: number;
  association: string;
}

export interface OperatorRecord {
  id: string;
  name: string;
  plate: string;
  route: string;
  totalPaidZar: number;
  status: 'Active' | 'Verified';
}

export interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
  avatar: string;
}

export const INITIAL_CONTRIBUTIONS: ContributionRecord[] = [
  {
    id: 'TL-DEMO-0086',
    plate: 'GP 0021',
    operatorName: 'Sipho Dlamini',
    amountZar: 500,
    status: 'Pending',
    timestamp: 'Demo sample · SAST',
    txHash: '',
    blockNumber: 0,
    association: 'Johannesburg Central Taxi Association',
  },
  {
    id: 'TL-DEMO-0085',
    plate: 'GP 0014',
    operatorName: 'Thabo Mokoena',
    amountZar: 350,
    status: 'Pending',
    timestamp: 'Demo sample · SAST',
    txHash: '',
    blockNumber: 0,
    association: 'Johannesburg Central Taxi Association',
  },
  {
    id: 'TL-DEMO-0084',
    plate: 'GP 0002',
    operatorName: 'Nomsa Khumalo',
    amountZar: 1200,
    status: 'Pending',
    timestamp: 'Demo sample · SAST',
    txHash: '',
    blockNumber: 0,
    association: 'Johannesburg Central Taxi Association',
  },
];

export const OPERATORS: OperatorRecord[] = [
  { id: 'OP-001', name: 'Sipho Dlamini', plate: 'GP 0021', route: 'Bree St ↔ Soweto', totalPaidZar: 4500, status: 'Active' },
  { id: 'OP-002', name: 'Thabo Mokoena', plate: 'GP 0014', route: 'Noord St ↔ Alexandra', totalPaidZar: 3750, status: 'Active' },
  { id: 'OP-003', name: 'Nomsa Khumalo', plate: 'GP 0002', route: 'Park Station ↔ Randburg', totalPaidZar: 4200, status: 'Active' },
  { id: 'OP-004', name: 'Bongani Ndlovu', plate: 'GP 0019', route: 'MTN Rank ↔ Tembisa', totalPaidZar: 3900, status: 'Active' },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "TaxiLedger brings the transparency we've always wanted in our association. It's simple, secure and built for our industry.",
    name: 'Sipho Dlamini',
    role: 'Taxi Operator, Johannesburg',
    avatar: '/images/avatar-1.jpg',
  },
  {
    quote:
      'Every rank marshal and vehicle owner can check weekly contributions in seconds. Disputes over missing paper slips have dropped dramatically.',
    name: 'Thabo Mokoena',
    role: 'Association Treasurer, Soweto',
    avatar: '/images/avatar-2.jpg',
  },
  {
    quote:
      'Having tamper-resistant receipts on Avalanche gives our members real confidence that association funds are properly accounted for.',
    name: 'Nomsa Khumalo',
    role: 'Fleet Coordinator, Alexandra',
    avatar: '/images/avatar-3.jpg',
  },
  {
    quote:
      'Registering a new operator takes less than a minute and every payment receipt stays verifiable by anyone on the rank.',
    name: 'Bongani Ndlovu',
    role: 'Route Marshal, Midrand',
    avatar: '/images/avatar-4.jpg',
  },
];

export const HERO_AVATARS = [
  { src: '/images/avatar-1.jpg', alt: 'Sipho Dlamini' },
  { src: '/images/avatar-2.jpg', alt: 'Thabo Mokoena' },
  { src: '/images/avatar-3.jpg', alt: 'Nomsa Khumalo' },
  { src: '/images/avatar-4.jpg', alt: 'Bongani Ndlovu' },
];

// ============================================================================
// Clearly-Labelled Demo Workspace Dataset (NEVER mixed with Live Records)
// Note: Demo records deliberately have onChainVerified: false and NO fabricated
// tx hashes so the UI never fakes blockchain confirmations.
// ============================================================================

export const DEFAULT_ASSOCIATION: AssociationProfile = {
  id: 'ASSOC-JHB-001',
  name: 'Johannesburg Central Taxi Association',
  shortName: 'JHB Central TA',
  registrationNumber: 'GP-TA-2018-0412',
  region: 'Gauteng · Johannesburg CBD & Soweto Corridors',
  adminContactName: 'Thabo Mokoena',
  adminContactEmail: 'treasury@jhbcentralta.org.za',
  adminContactPhone: '+27 11 492 0184',
  walletAddress: '',
  status: 'Active',
  monthlyTargetZar: 25000,
};

const daysAgoIso = (daysAgo: number, hour = 10, minute = 15): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

export const DEMO_OPERATORS: Operator[] = [
  {
    id: 'op-demo-1',
    associationId: DEFAULT_ASSOCIATION.id,
    operatorCode: 'OP-001',
    fullName: 'Sipho Dlamini',
    contactNumber: '+27 82 411 9021',
    vehicleReg: 'GP 0021 ZN',
    route: 'Bree Street ↔ Soweto (Baragwanath)',
    registrationDate: daysAgoIso(240),
    status: 'Active',
    notes: 'Primary morning commuter shift operator.',
    isDemo: true,
  },
  {
    id: 'op-demo-2',
    associationId: DEFAULT_ASSOCIATION.id,
    operatorCode: 'OP-002',
    fullName: 'Nomsa Khumalo',
    contactNumber: '+27 83 519 4402',
    vehicleReg: 'GP 0002 ZN',
    route: 'Park Station ↔ Randburg',
    registrationDate: daysAgoIso(210),
    status: 'Active',
    notes: 'Fleet owner (2 Quantum minibuses).',
    isDemo: true,
  },
  {
    id: 'op-demo-3',
    associationId: DEFAULT_ASSOCIATION.id,
    operatorCode: 'OP-003',
    fullName: 'Bongani Ndlovu',
    contactNumber: '+27 72 883 1904',
    vehicleReg: 'GP 0019 ZN',
    route: 'MTN Rank ↔ Tembisa',
    registrationDate: daysAgoIso(185),
    status: 'Active',
    notes: 'Consistent weekly rank fee contributor.',
    isDemo: true,
  },
  {
    id: 'op-demo-4',
    associationId: DEFAULT_ASSOCIATION.id,
    operatorCode: 'OP-004',
    fullName: 'Lindiwe Maseko',
    contactNumber: '+27 84 205 7718',
    vehicleReg: 'GP 0034 ZN',
    route: 'Noord Street ↔ Alexandra',
    registrationDate: daysAgoIso(120),
    status: 'Active',
    notes: 'Committee safety representative.',
    isDemo: true,
  },
  {
    id: 'op-demo-5',
    associationId: DEFAULT_ASSOCIATION.id,
    operatorCode: 'OP-005',
    fullName: 'Mandla Zulu',
    contactNumber: '+27 76 390 6120',
    vehicleReg: 'GP 0041 ZN',
    route: 'Bree Street ↔ Diepkloof',
    registrationDate: daysAgoIso(92),
    status: 'Active',
    isDemo: true,
  },
  {
    id: 'op-demo-6',
    associationId: DEFAULT_ASSOCIATION.id,
    operatorCode: 'OP-006',
    fullName: 'Precious Sithole',
    contactNumber: '+27 71 644 3812',
    vehicleReg: 'GP 0052 ZN',
    route: 'Wanderers Rank ↔ Midrand',
    registrationDate: daysAgoIso(45),
    status: 'Inactive',
    notes: 'Vehicle undergoing scheduled roadworthy inspection.',
    isDemo: true,
  },
  {
    id: 'op-demo-7',
    associationId: DEFAULT_ASSOCIATION.id,
    operatorCode: 'OP-007',
    fullName: 'Kagiso Molefe',
    contactNumber: '+27 79 512 8840',
    vehicleReg: 'GP 0068 ZN',
    route: 'Noord Street ↔ Sandton',
    registrationDate: daysAgoIso(12),
    status: 'Active',
    notes: 'Newly onboarded operator for Q4 peak route.',
    isDemo: true,
  },
  {
    id: 'op-demo-8',
    associationId: DEFAULT_ASSOCIATION.id,
    operatorCode: 'OP-008',
    fullName: 'Zanele Nkosi',
    contactNumber: '+27 81 739 2209',
    vehicleReg: 'GP 0075 ZN',
    route: 'Park Station ↔ Fourways',
    registrationDate: daysAgoIso(5),
    status: 'Active',
    notes: 'Recently registered this week.',
    isDemo: true,
  },
];

export const DEMO_CONTRIBUTIONS: Contribution[] = [
  {
    id: 'ct-demo-12',
    reference: 'TL-DEMO-0112',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-1',
    operatorCode: 'OP-001',
    operatorName: 'Sipho Dlamini',
    vehicleReg: 'GP 0021 ZN',
    amountZar: 1850,
    contributionType: 'Monthly contribution',
    paymentReference: 'RANK-NOV-001',
    description: 'November association monthly levy (Demo entry — awaiting Fuji contract deployment)',
    date: daysAgoIso(0, 9, 40),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-11',
    reference: 'TL-DEMO-0111',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-2',
    operatorCode: 'OP-002',
    operatorName: 'Nomsa Khumalo',
    vehicleReg: 'GP 0002 ZN',
    amountZar: 2400,
    contributionType: 'Monthly contribution',
    paymentReference: 'RANK-NOV-002',
    description: 'Dual-vehicle monthly levy settlement (Demo entry)',
    date: daysAgoIso(1, 15, 22),
    recordedBy: 'Thabo Mokoena',
    status: 'Pending',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-10',
    reference: 'TL-DEMO-0110',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-3',
    operatorCode: 'OP-003',
    operatorName: 'Bongani Ndlovu',
    vehicleReg: 'GP 0019 ZN',
    amountZar: 650,
    contributionType: 'Weekly contribution',
    paymentReference: 'WK48-OP003',
    description: 'Week 48 rank marshal operations fee (Demo entry)',
    date: daysAgoIso(2, 11, 5),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-9',
    reference: 'TL-DEMO-0109',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-4',
    operatorCode: 'OP-004',
    operatorName: 'Lindiwe Maseko',
    vehicleReg: 'GP 0034 ZN',
    amountZar: 1500,
    contributionType: 'Special levy',
    paymentReference: 'SAFETY-2026-04',
    description: 'Rank shelter & lighting maintenance special levy (Demo entry)',
    date: daysAgoIso(4, 14, 18),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-8',
    reference: 'TL-DEMO-0108',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-7',
    operatorCode: 'OP-007',
    operatorName: 'Kagiso Molefe',
    vehicleReg: 'GP 0068 ZN',
    amountZar: 1950,
    contributionType: 'Monthly contribution',
    paymentReference: 'RANK-NOV-007',
    description: 'Initial November monthly dues (Demo entry)',
    date: daysAgoIso(6, 10, 48),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-7',
    reference: 'TL-DEMO-0107',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-5',
    operatorCode: 'OP-005',
    operatorName: 'Mandla Zulu',
    vehicleReg: 'GP 0041 ZN',
    amountZar: 1200,
    contributionType: 'Weekly contribution',
    paymentReference: 'WK47-OP005',
    description: 'Combined two-week rank contribution (Demo entry)',
    date: daysAgoIso(11, 16, 12),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-6',
    reference: 'TL-DEMO-0106',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-8',
    operatorCode: 'OP-008',
    operatorName: 'Zanele Nkosi',
    vehicleReg: 'GP 0075 ZN',
    amountZar: 2100,
    contributionType: 'Monthly contribution',
    paymentReference: 'RANK-NOV-008',
    description: 'Monthly route contribution (Demo entry)',
    date: daysAgoIso(18, 9, 30),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-5',
    reference: 'TL-DEMO-0105',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-1',
    operatorCode: 'OP-001',
    operatorName: 'Sipho Dlamini',
    vehicleReg: 'GP 0021 ZN',
    amountZar: 2200,
    contributionType: 'Monthly contribution',
    paymentReference: 'RANK-OCT-001',
    description: 'October monthly levy (Demo entry)',
    date: daysAgoIso(36, 11, 0),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-4',
    reference: 'TL-DEMO-0104',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-2',
    operatorCode: 'OP-002',
    operatorName: 'Nomsa Khumalo',
    vehicleReg: 'GP 0002 ZN',
    amountZar: 3100,
    contributionType: 'Monthly contribution',
    paymentReference: 'RANK-SEP-002',
    description: 'September fleet contribution (Demo entry)',
    date: daysAgoIso(68, 10, 15),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-3',
    reference: 'TL-DEMO-0103',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-3',
    operatorCode: 'OP-003',
    operatorName: 'Bongani Ndlovu',
    vehicleReg: 'GP 0019 ZN',
    amountZar: 2800,
    contributionType: 'Special levy',
    paymentReference: 'ROAD-AUG-003',
    description: 'Annual compliance & insurance fund (Demo entry)',
    date: daysAgoIso(102, 13, 45),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-2',
    reference: 'TL-DEMO-0102',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-4',
    operatorCode: 'OP-004',
    operatorName: 'Lindiwe Maseko',
    vehicleReg: 'GP 0034 ZN',
    amountZar: 2600,
    contributionType: 'Monthly contribution',
    paymentReference: 'RANK-JUL-004',
    description: 'July association levy (Demo entry)',
    date: daysAgoIso(140, 9, 20),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
  {
    id: 'ct-demo-1',
    reference: 'TL-DEMO-0101',
    associationId: DEFAULT_ASSOCIATION.id,
    associationName: DEFAULT_ASSOCIATION.name,
    operatorId: 'op-demo-5',
    operatorCode: 'OP-005',
    operatorName: 'Mandla Zulu',
    vehicleReg: 'GP 0041 ZN',
    amountZar: 1900,
    contributionType: 'Other',
    paymentReference: 'ONBOARD-2026-05',
    description: 'Association onboarding administration fee (Demo entry)',
    date: daysAgoIso(185, 14, 0),
    recordedBy: 'Thabo Mokoena',
    status: 'Off-Chain Draft',
    onChainVerified: false,
    isDemo: true,
  },
];

export const DEMO_ACTIVITIES: ActivityEvent[] = [
  {
    id: 'act-demo-1',
    category: 'application',
    type: 'contribution_initiated',
    title: 'Demo contribution draft logged',
    description: 'Logged R1,850 Monthly contribution for Sipho Dlamini (OP-001) — awaiting TaxiLedger.sol deployment on Fuji.',
    actor: 'Thabo Mokoena',
    timestamp: daysAgoIso(0, 9, 40),
    reference: 'TL-DEMO-0112',
    isDemo: true,
  },
  {
    id: 'act-demo-2',
    category: 'application',
    type: 'operator_registered',
    title: 'New taxi operator registered',
    description: 'Zanele Nkosi (OP-008 · GP 0075 ZN) added to the off-chain association directory.',
    actor: 'Thabo Mokoena',
    timestamp: daysAgoIso(5, 11, 20),
    reference: 'OP-008',
    isDemo: true,
  },
  {
    id: 'act-demo-3',
    category: 'application',
    type: 'operator_registered',
    title: 'New taxi operator registered',
    description: 'Kagiso Molefe (OP-007 · GP 0068 ZN) registered on Noord Street ↔ Sandton corridor.',
    actor: 'Thabo Mokoena',
    timestamp: daysAgoIso(12, 10, 15),
    reference: 'OP-007',
    isDemo: true,
  },
  {
    id: 'act-demo-4',
    category: 'application',
    type: 'association_updated',
    title: 'Monthly collection target configured',
    description: 'Set monthly association contribution target to R25,000 for tracking purposes.',
    actor: 'Thabo Mokoena',
    timestamp: daysAgoIso(15, 16, 0),
    reference: DEFAULT_ASSOCIATION.id,
    isDemo: true,
  },
];
