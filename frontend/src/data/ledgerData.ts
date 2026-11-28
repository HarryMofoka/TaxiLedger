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
    id: 'TL-000086',
    plate: 'GP 0021',
    operatorName: 'Sipho Dlamini',
    amountZar: 500,
    status: 'Confirmed',
    timestamp: 'Today, 09:38 SAST',
    txHash: '0x8f4c91b2d7a4e6039f81c2b3a91e5d0c4a7b2e19c8d0f1a2b3c4d5e6f70819a2',
    blockNumber: 39481204,
    association: 'Johannesburg Central Taxi Association',
  },
  {
    id: 'TL-000085',
    plate: 'GP 0014',
    operatorName: 'Thabo Mokoena',
    amountZar: 250,
    status: 'Confirmed',
    timestamp: 'Today, 08:54 SAST',
    txHash: '0x3a92e7c10b5f8421d69c84a20e31f7c49b2d81e5f0a3c6b9d2e5f8a1c4b7d0e3',
    blockNumber: 39480917,
    association: 'Johannesburg Central Taxi Association',
  },
  {
    id: 'TL-000084',
    plate: 'GP 0002',
    operatorName: 'Nomsa Khumalo',
    amountZar: 350,
    status: 'Confirmed',
    timestamp: 'Yesterday, 17:19 SAST',
    txHash: '0x7c10d4f92a8e5316b09f3e7c2a4d81b5e0f6c9a2d3b4e7f0a1c2d5e8f9b0c3a6',
    blockNumber: 39476442,
    association: 'Johannesburg Central Taxi Association',
  },
  {
    id: 'TL-000083',
    plate: 'GP 0019',
    operatorName: 'Bongani Ndlovu',
    amountZar: 500,
    status: 'Confirmed',
    timestamp: 'Yesterday, 14:05 SAST',
    txHash: '0x5e2b8f19c4d7a036e91b5c8d2f4a70e3b6c9d2f5a8e1b4c7d0f3a6e9b2c5d8f1',
    blockNumber: 39474118,
    association: 'Johannesburg Central Taxi Association',
  },
];

export const OPERATORS: OperatorRecord[] = [
  { id: 'OP-01', name: 'Sipho Dlamini', plate: 'GP 0021', route: 'Bree St ↔ Soweto', totalPaidZar: 4500, status: 'Verified' },
  { id: 'OP-02', name: 'Thabo Mokoena', plate: 'GP 0014', route: 'Noord St ↔ Alexandra', totalPaidZar: 3750, status: 'Verified' },
  { id: 'OP-03', name: 'Nomsa Khumalo', plate: 'GP 0002', route: 'Park Station ↔ Randburg', totalPaidZar: 4200, status: 'Verified' },
  { id: 'OP-04', name: 'Bongani Ndlovu', plate: 'GP 0019', route: 'MTN Rank ↔ Tembisa', totalPaidZar: 3900, status: 'Active' },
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
      'Every rank marshal and vehicle owner can check weekly contributions in seconds. Disputes over missing paper slips have dropped to zero.',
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
