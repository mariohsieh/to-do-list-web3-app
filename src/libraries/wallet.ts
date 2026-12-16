import {
  BaseError,
  createWalletClient,
  createPublicClient,
  custom,
  http
} from 'viem';
import { anvil } from 'viem/chains';
import 'viem/window';

function ConnectPublicClient() {
  // Declare a Public Client
  const publicClient = createPublicClient({
    chain: anvil,
    transport: http()
  });

  return publicClient;
}

function ConnectWalletClient() {
  // Check for window.ethereum
  const transport = _validateWallet();

  // Declare a Wallet Client
  const walletClient = createWalletClient({
    chain: anvil,
    transport
  });

  return walletClient;
}

let publicClient!: ReturnType<typeof ConnectPublicClient>;
let walletClient!: ReturnType<typeof ConnectWalletClient>;

const initWeb3Clients = () => {
  publicClient = ConnectPublicClient();
  walletClient = ConnectWalletClient();
};

/**
 * Ensures the injected browser wallet is on the Anvil chain, adding it if missing.
 */
async function ensureAnvilChain() {
  const currentChainId = await walletClient.getChainId();
  if (currentChainId === anvil.id) {
    return currentChainId;
  }

  try {
    await walletClient.switchChain({ id: anvil.id });
  } catch (error) {
    // EIP-1193 code 4902: requested chain has not been added to the wallet
    if (!hasRpcErrorCode(error, 4902)) {
      throw error;
    }
    await walletClient.addChain({ chain: anvil });
    if ((await walletClient.getChainId()) !== anvil.id) {
      await walletClient.switchChain({ id: anvil.id });
    }
  }

  return walletClient.getChainId();
}

/**
 * Requests account permissions in the browser wallet so the user can pick/switch accounts,
 * falling back to requestAddresses if wallet_requestPermissions is unsupported.
 */
async function requestWalletAccounts() {
  try {
    await walletClient.requestPermissions({ eth_accounts: {} });
  } catch (error) {
    // JSON-RPC -32601: Method not found (wallet does not support EIP-2255)
    if (!hasRpcErrorCode(error, -32601)) {
      throw error;
    }
  }

  return walletClient.requestAddresses();
}

//////////////////////////////////////////////
// helper functions
//////////////////////////////////////////////
function hasRpcErrorCode(error: unknown, code: number): boolean {
  if (error instanceof BaseError) {
    return Boolean(
      error.walk((err) => typeof err === 'object' && err !== null && 'code' in err && err.code === code)
    );
  }
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
}

function _validateWallet() {
  // Check for window.ethereum
  if (window.ethereum) {
    return custom(window.ethereum!);
  } else {
    const errorMessage = 'Web3 wallet is not installed. Please install one to proceed.';
    throw new Error(errorMessage);
  }
}

export {
  initWeb3Clients,
  ensureAnvilChain,
  requestWalletAccounts,
  publicClient,
  walletClient
};
