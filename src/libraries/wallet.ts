import {
  createWalletClient,
  createPublicClient,
  custom,
  http
} from 'viem';
import { sepolia } from 'viem/chains';
import 'viem/window';

function ConnectPublicClient() {
  // Delcare a Public Client
  const publicClient = createPublicClient({
    chain: sepolia,
    transport: http()
  });

  return publicClient;
}

function ConnectWalletClient() {
  // Check for window.ethereum
  const transport = _validateWallet();

  // Declare a Wallet Client
  const walletClient = createWalletClient({
    chain: sepolia,
    transport
  });

  return walletClient;
}

let publicClient!: ReturnType<typeof ConnectPublicClient>;
let walletClient!: ReturnType<typeof ConnectWalletClient>;

const initWeb3Clients = () => {
  publicClient = ConnectPublicClient();
  walletClient = ConnectWalletClient();
}

//////////////////////////////////////////////
// helper functions
//////////////////////////////////////////////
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
  publicClient,
  walletClient
};
