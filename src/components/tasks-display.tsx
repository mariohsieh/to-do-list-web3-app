'use client';

import { useEffect } from 'react';

import { useAppSelector } from '@/state/hooks';
import {
  publicClient,
  walletClient
} from '@/libraries/wallet';
import {
  getConnectionStatus,
  getWalletAddress,
  getWalletBalance
} from '@/state/features/wallet-slice';
import { wagmiAbi } from '@/abi/to-do-list';

function TasksDisplay() {
  const isConnected = useAppSelector(getConnectionStatus);
  const walletAddress = useAppSelector(getWalletAddress);
  const walletBalance = useAppSelector(getWalletBalance);

  // useEffect(() => {
  //   console.log('tasks-display: inside useEffect', {
  //     isConnected,
  //     walletAddress,
  //     walletBalance
  //   });

  //   async function getTasks() {
  //     if (publicClient && walletAddress) {
  //       // read from blockchain to get tasks
  //       let getTasksResponse;
  //       try {
  //         getTasksResponse = await publicClient.readContract({
  //           address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  //           abi: wagmiAbi,
  //           functionName: 'getTasks'
  //         });
  //       } catch (err) {
  //         console.log(err);
  //       }

  //       console.log('tasks-display: getsTasks', getTasksResponse);
  //     }
  //   }
  //   getTasks();
  // }, [isConnected, walletAddress, walletBalance]);

  const handleClick = async () => {
    if (publicClient && walletClient && walletAddress) {
      // read from blockchain to get tasks
      let getTasksResponse;
      try {
        getTasksResponse = await publicClient.readContract({
          account: walletAddress,
          address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
          abi: wagmiAbi,
          functionName: 'getTasks'
        });
        console.log('tasks-display: getsTasks', getTasksResponse);
      } catch (err) {
        console.log(err);
      }
    }
  };

  // const createTask = async () => {
  //   if (publicClient && walletClient && walletAddress) {
  //     const { request } = await publicClient.simulateContract({
  //       account: walletAddress,
  //       address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  //       abi: wagmiAbi,
  //       functionName: 'createTask',
  //       args: ['happy new year']
  //     })
  //     const receipt = await walletClient.writeContractSync(request)
  //   }
  // };


  // console.log('tasks-display: component start', {
  //   publicClient,
  //   walletClient,
  //   walletAddress,
  //   walletBalance
  // });


  return (
    <section>
      <button className='cursor-pointer' onClick={handleClick}>Get Tasks</button>
    </section>
  );
}

export default TasksDisplay;
