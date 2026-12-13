'use client';

import { useState } from 'react';
import {
  ConnectPublicClient,
  ConnectWalletClient
} from '../libraries/wallet';

interface StatusPropType {
  address: string | null;
  balance: BigInt;
}

function Status({ address, balance }: StatusPropType) {
  if (!address) {
    return (
      <div className='flex items-center'>
        <div className='border bg-red-600 border-red-600 rounded-full w-1.5 h-1.5 mr-2'>
        </div>
        <div>Disconnected</div>
      </div>
    );
  }

  return (
    <div className='flex items-center w-full'>
      <div className='border bg-green-500 border-green-500 rounded-full w-1.5 h-1.5 mr-2'></div>
      <div className='text-xs md:text-xs'>Account: {address} <br /> Balance: {balance.toString()}</div>
    </div>
  );
}

function WalletButton() {
  // State variables for address & balance
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<BigInt>(BigInt(0));

  // Function requests connection and retrieves the address of wallet
  // Then it retrievies the balance of the address
  // Finally it updates the value for address & balance variable
  async function handleClick() {
    try {
      // Instantiate a Public & Wallet Client
      const publicClient = ConnectPublicClient();
      const walletClient = ConnectWalletClient();


      console.log('walletButton: publicClient', publicClient);
      console.log('walletButton: walletClient', walletClient);


      // Performs Wallet Action to retrieve wallet address
      const accounts = await walletClient.requestAddresses();
      const [address] = await walletClient.getAddresses();
      const chainId = await walletClient.getChainId();

      // Use wallet address to retrieve address balance
      // for specified chain (sepolia)
      const balance = await publicClient.getBalance({ address });

      // Update values for address & balance state variable
      setAddress(address);
      setBalance(balance);


      console.log('walletButton: info', {
        accounts,
        address,
        balance,
        chainId
      });


    } catch (error) {
      // Error handling
      alert(`Transaction failed: ${error}`);
    }
  }

  return (
    <section>
      <Status address={address} balance={balance} />
      <button className='px-8 py-2 border flex flex-row cursor-pointer' onClick={handleClick}>
        <h4>Connect Wallet</h4>
      </button>
    </section>
  );
}

export default WalletButton;
