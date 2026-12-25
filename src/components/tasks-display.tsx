'use client';

import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/state/hooks';
import {
  getConnectionStatus,
  getWalletAddress
} from '@/state/features/wallet-slice';
import {
  getTasks,
  selectTaskIds,
  selectTaskById
} from '@/state/features/tasks-slice';

interface TaskExcerptProps {
  taskId: string;
}

function TaskExcerpt({ taskId }: TaskExcerptProps) {
  // use taskId to get task
  const task = useAppSelector(state => selectTaskById(state, taskId));
  return (
    <article key={task.id}>
      <h4>{task.content.substring(0, 100)}</h4>
    </article>
  );
}

function TasksDisplay() {
  const dispatch = useAppDispatch();

  const isConnected = useAppSelector(getConnectionStatus);
  const walletAddress = useAppSelector(getWalletAddress);
  const taskIds = useAppSelector(selectTaskIds);

  const handleClick = async () => {
    if (isConnected && walletAddress) {
      // dispatch action to get tasks
      dispatch(getTasks());
    }
  };

  if (!isConnected) {
    return null;
  }

  return (
    <section>
      <button className='cursor-pointer' onClick={handleClick}>Get Tasks</button>
      {
        taskIds.map((id) => (
          <TaskExcerpt key={id} taskId={id} />
        ))
      }
    </section>
  );
}

export default TasksDisplay;
