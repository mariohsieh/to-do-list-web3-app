'use client';

import { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/state/hooks';

import {
  initWeb3Clients,
  publicClient,
  walletClient
} from '../libraries/wallet';
import {
  setWalletAddress,
  setWalletBalance,
  toggleConnectionStatus
} from '@/state/features/wallet-slice';

interface StatusPropType {
  address: string | null;
  balance: bigint;
}

function Status({ address, balance }: StatusPropType) {


  console.log('inside status component', {
    address,
    balance
  });



  const dotColor = address ? 'bg-green-500 border-green-500' : 'bg-red-600 border-red-600';
  const statusText = address ? 'Connected' : 'Disconnected';

  return (
    <article className='flex items-center'>
      <span className={`border ${dotColor} rounded-full w-2 h-2 mr-2`}></span>
      <p>{statusText}</p>
    </article>
  );
}

function WalletButton() {
  // DEBUG
  const dispatch = useAppDispatch();
  const isConnected = useAppSelector((state) => state.wallet.isConnected);
  console.log('walletButton: isConnected', isConnected);


  // State variables for address & balance
  // should these be moved to parent component and passed down as props?
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<bigint>(BigInt(0));

  // DEBUG

  useEffect(() => {
    if (address) {
      dispatch(toggleConnectionStatus());
      dispatch(setWalletAddress(address));
      dispatch(setWalletBalance(balance.toString()));
    }
  }, [address, balance]);


  // Function requests connection and retrieves the address of wallet
  // Then it retrievies the balance of the address
  // Finally it updates the value for address & balance variable
  async function handleClick() {
    try {
      // Initialize web3 wallet clients
      initWeb3Clients();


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
      alert(`web3 wallet connection failed: ${error}`);
    }
  }

  return (
    <section>
      <Status address={address} balance={balance} />
      <button className='px-8 py-2 border flex flex-row cursor-pointer' onClick={() => handleClick()}>
        <h4>Connect Wallet</h4>
      </button>
    </section>
  );
}

export default WalletButton;
