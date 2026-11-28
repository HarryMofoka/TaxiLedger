import { OnChainReceiptSummary } from '../types/ledger';

export const AVALANCHE_FUJI = {
  chainId: 43113,
  chainIdHex: '0xa869',
  name: 'Avalanche Fuji C-Chain',
  shortName: 'Fuji C-Chain',
  nativeCurrency: {
    name: 'Avalanche',
    symbol: 'AVAX',
    decimals: 18,
  },
  rpcUrl:
    (import.meta.env.VITE_AVALANCHE_FUJI_RPC_URL as string | undefined)?.trim() ||
    'https://api.avax-test.network/ext/bc/C/rpc',
  explorerBaseUrl:
    (import.meta.env.VITE_AVALANCHE_FUJI_EXPLORER_URL as string | undefined)?.trim() ||
    'https://explorer-test.avax.network/c-chain',
} as const;

const RAW_CONTRACT_ADDR = (
  import.meta.env.VITE_TAXILEDGER_CONTRACT_ADDRESS as string | undefined
)?.trim();

export const TAXILEDGER_CONTRACT_ADDRESS: string | null =
  RAW_CONTRACT_ADDR && /^0x[a-fA-F0-9]{40}$/.test(RAW_CONTRACT_ADDR)
    ? RAW_CONTRACT_ADDR
    : null;

export const IS_CONTRACT_DEPLOYED = Boolean(TAXILEDGER_CONTRACT_ADDRESS);

/**
 * Planned TaxiLedger.sol ABI interface (Milestone 2 target).
 * Currently the repository only contains contracts/Starter.sol; TaxiLedger.sol is
 * tracked for implementation & Avalanche Fuji deployment.
 */
export const TAXILEDGER_TARGET_ABI = [
  'function recordContribution(string operatorId, uint256 amountZar, string contributionType, string paymentRef) external returns (uint256)',
  'function verifyReceipt(uint256 receiptId) external view returns (bool exists, string operatorId, uint256 amountZar, address recordedBy, uint256 timestamp)',
  'event ContributionRecorded(uint256 indexed receiptId, string indexed operatorId, uint256 amountZar, string contributionType, address indexed recordedBy, uint256 timestamp)',
] as const;

export function getExplorerTxUrl(txHash: string): string {
  const cleanBase = AVALANCHE_FUJI.explorerBaseUrl.replace(/\/$/, '');
  return `${cleanBase}/tx/${txHash}`;
}

export function getExplorerAddressUrl(address: string): string {
  const cleanBase = AVALANCHE_FUJI.explorerBaseUrl.replace(/\/$/, '');
  return `${cleanBase}/address/${address}`;
}

export function isValidTxHash(value: string): boolean {
  return /^0x[a-fA-F0-9]{64}$/.test(value.trim());
}

export function isValidAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

export function isValidReferenceFormat(value: string): boolean {
  return /^TL-[A-Z0-9-]{4,24}$/i.test(value.trim());
}

export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
  isMetaMask?: boolean;
  isAvalanche?: boolean;
}

export function getBrowserEthereumProvider(): Eip1193Provider | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    avalanche?: Eip1193Provider;
    ethereum?: Eip1193Provider;
  };
  return win.avalanche ?? win.ethereum ?? null;
}

interface JsonRpcResponse<T> {
  jsonrpc: string;
  id: number;
  result?: T;
  error?: { code: number; message: string };
}

async function fujiRpcCall<T>(method: string, params: unknown[]): Promise<T> {
  const response = await fetch(AVALANCHE_FUJI.rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method,
      params,
    }),
  });
  if (!response.ok) {
    throw new Error(`Avalanche Fuji RPC returned HTTP ${response.status}`);
  }
  const json = (await response.json()) as JsonRpcResponse<T>;
  if (json.error) {
    throw new Error(json.error.message || 'Avalanche Fuji RPC error');
  }
  return json.result as T;
}

interface RawTx {
  hash: string;
  from: string;
  to: string | null;
  blockNumber: string | null;
}

interface RawReceipt {
  transactionHash: string;
  blockNumber: string;
  from: string;
  to: string | null;
  status: string;
  logs: Array<{ address: string; topics: string[]; data: string }>;
}

interface RawBlock {
  timestamp: string;
}

/**
 * Queries Avalanche Fuji C-Chain directly via JSON-RPC to verify a transaction hash.
 * Never fabricates receipts: returns null when the transaction does not exist on Fuji.
 */
export async function fetchFujiTransactionVerification(
  txHash: string
): Promise<OnChainReceiptSummary | null> {
  const cleanHash = txHash.trim();
  if (!isValidTxHash(cleanHash)) {
    return null;
  }

  const [tx, receipt] = await Promise.all([
    fujiRpcCall<RawTx | null>('eth_getTransactionByHash', [cleanHash]),
    fujiRpcCall<RawReceipt | null>('eth_getTransactionReceipt', [cleanHash]),
  ]);

  if (!tx && !receipt) {
    return null;
  }

  if (tx && !receipt) {
    return {
      txHash: cleanHash,
      from: tx.from,
      to: tx.to ?? undefined,
      status: 'pending',
      logsCount: 0,
      contractMatchesConfigured: TAXILEDGER_CONTRACT_ADDRESS
        ? tx.to?.toLowerCase() === TAXILEDGER_CONTRACT_ADDRESS.toLowerCase()
        : null,
    };
  }

  if (!receipt) return null;

  const blockNum = parseInt(receipt.blockNumber, 16);
  let timestampIso: string | undefined;
  try {
    const block = await fujiRpcCall<RawBlock | null>('eth_getBlockByNumber', [
      receipt.blockNumber,
      false,
    ]);
    if (block?.timestamp) {
      timestampIso = new Date(parseInt(block.timestamp, 16) * 1000).toISOString();
    }
  } catch {
    // Timestamp lookup is optional enrichment; receipt status remains valid.
  }

  const confirmed = receipt.status === '0x1';
  return {
    txHash: receipt.transactionHash,
    blockNumber: Number.isNaN(blockNum) ? undefined : blockNum,
    from: receipt.from,
    to: receipt.to ?? undefined,
    status: confirmed ? 'confirmed' : 'failed',
    logsCount: Array.isArray(receipt.logs) ? receipt.logs.length : 0,
    contractMatchesConfigured: TAXILEDGER_CONTRACT_ADDRESS
      ? receipt.to?.toLowerCase() === TAXILEDGER_CONTRACT_ADDRESS.toLowerCase()
      : null,
    timestampIso,
  };
}

export async function waitForFujiReceipt(
  txHash: string,
  maxAttempts = 30,
  intervalMs = 2000
): Promise<OnChainReceiptSummary> {
  for (let i = 0; i < maxAttempts; i++) {
    const summary = await fetchFujiTransactionVerification(txHash);
    if (summary && (summary.status === 'confirmed' || summary.status === 'failed')) {
      return summary;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  return {
    txHash,
    status: 'pending',
    logsCount: 0,
    contractMatchesConfigured: null,
  };
}

/**
 * Encodes a UTF-8 contribution metadata payload as hex calldata when submitting
 * to a deployed contract address configured via VITE_TAXILEDGER_CONTRACT_ADDRESS.
 */
export function encodeContributionMetadataHex(payload: {
  reference: string;
  operatorCode: string;
  amountZar: number;
  contributionType: string;
}): string {
  const text = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(text);
  return (
    '0x' +
    Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  );
}
