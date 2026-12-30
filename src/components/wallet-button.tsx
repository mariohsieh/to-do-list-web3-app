'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Address } from 'viem';
import { useAppSelector, useAppDispatch } from '@/state/hooks';

import {
  ensureAnvilChain,
  initWeb3Clients,
  publicClient,
  requestWalletAccounts,
  walletClient
} from '../libraries/wallet';
import {
  setConnectionStatus,
  setWalletAddress,
  setWalletBalance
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
  const [address, setAddress] = useState<Address | null>(null);
  const [balance, setBalance] = useState<bigint>(BigInt(0));

  // DEBUG

  const refreshAccountState = useCallback(async (account: Address | null) => {
    if (!account) {
      setAddress(null);
      setBalance(BigInt(0));
      return;
    }

    if (!publicClient) {
      initWeb3Clients();
    }

    const nextBalance = await publicClient.getBalance({ address: account });
    setAddress(account);
    setBalance(nextBalance);
  }, []);

  useEffect(() => {
    dispatch(setConnectionStatus(Boolean(address)));
    dispatch(setWalletAddress(address));
    dispatch(setWalletBalance(address ? balance.toString() : '0'));
  }, [address, balance, dispatch]);

  useEffect(() => {
    const ethereum = window.ethereum;
    if (!ethereum?.on) {
      return;
    }

    const handleAccountsChanged = (accounts: Address[]) => {
      void refreshAccountState(accounts[0] ?? null);
    };

    const handleChainChanged = () => {
      if (address) {
        void refreshAccountState(address);
      }
    };

    ethereum.on('accountsChanged', handleAccountsChanged);
    ethereum.on('chainChanged', handleChainChanged);

    return () => {
      ethereum.removeListener('accountsChanged', handleAccountsChanged);
      ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [address, refreshAccountState]);


  // Function requests connection and retrieves the address of wallet
  // Then it retrievies the balance of the address
  // Finally it updates the value for address & balance variable
  const handleClick = async () => {
    try {
      // Initialize web3 wallet clients
      initWeb3Clients();


      console.log('walletButton: publicClient', publicClient);
      console.log('walletButton: walletClient', walletClient);


      // Prompt wallet account selection, then switch/add Anvil before reading final address
      const accounts = await requestWalletAccounts();
      const chainId = await ensureAnvilChain();
      const [selectedAddress] = await walletClient.getAddresses();
      const activeAddress = selectedAddress ?? accounts[0] ?? null;

      await refreshAccountState(activeAddress);

      console.log('walletButton: info', {
        accounts,
        address: activeAddress,
        chainId
      });


    } catch (error) {
      // Error handling
      alert(`web3 wallet connection failed: ${error}`);
    }
  }

  const disableButton = !!address;
  const buttonStyle = address ? 'border opacity-50' : 'bg-sky-500 border-sky-500 cursor-pointer';

  return (
    <section>
      <Status address={address} balance={balance} />
      <button disabled={disableButton} className={`px-8 py-2 flex flex-row ${buttonStyle}`} onClick={handleClick}>
        <h4>Connect Wallet</h4>
      </button>
    </section>
  );
}

export default WalletButton;
