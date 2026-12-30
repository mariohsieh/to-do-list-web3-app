'use client';

import React, { useEffect, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/state/hooks';
import {
  getConnectionStatus,
  getWalletAddress
} from '@/state/features/wallet-slice';
import {
  createTask,
  getTasks,
  selectTaskIds,
  selectTaskById,
  selectTasksStatus
} from '@/state/features/tasks-slice';

interface TaskExcerptProps {
  taskId: string;
}

function TaskExcerpt({ taskId }: TaskExcerptProps) {
  // use taskId to get task
  const task = useAppSelector(state => selectTaskById(state, taskId));
  return (
    <article className='border m-2 px-8 py-2 bg-amber-400 border-amber-400 text-black' key={task.id}>
      <h4>ID: {task.id}</h4>
      <h4>{task.content.substring(0, 100)}</h4>
      <h6 className='cursor-pointer'>
        {
          task.isComplete ? 'Mark Incomplete' : 'Mark Complete'
        }
      </h6>
      <h6>Created on: {task.createdAt}</h6>
      <h6>Last updated: {task.updatedAt}</h6>
    </article>
  );
}

function TasksDisplay() {
  const dispatch = useAppDispatch();

  const isConnected = useAppSelector(getConnectionStatus);
  const walletAddress = useAppSelector(getWalletAddress);
  const tasksStatus = useAppSelector(selectTasksStatus);
  const taskIds = useAppSelector(selectTaskIds);

  const [taskValue, setTaskValue] = useState<string>('');

  useEffect(() => {
    // fetch tasks after connection
    if (isConnected) {
      dispatch(getTasks());
    }
  }, [isConnected, dispatch]);

  const createTaskHandler = async () => {
    const taskText = taskValue.trim();
    if (!taskText) {
      alert('please add a task');
      return;
    }

    if (isConnected && walletAddress) {
      // dispatch action to create task
      await dispatch(createTask(taskValue));
      setTaskValue('');
    }
  };

  if (!isConnected || !taskIds) {
    return null;
  }

  let content: React.ReactNode;

  if (tasksStatus === 'pending') {
    // show loading
  } else if (tasksStatus === 'rejected') {
    // show error message
  } else {
    content = taskIds?.map((id) => (
      <TaskExcerpt key={id} taskId={id} />
    ));
  }

  return (
    <>
      <section className=''>
        <h4>Task Actions</h4>
        <article className='flex flex-row justify-between'>
          <input type='search' placeholder='type a task' value={taskValue} onChange={(event) => setTaskValue(event.target.value)} className='border mr-2 px-4 py-2' />
          <button className='cursor-pointer ml-2 px-4 py-2 bg-sky-500 border-sky-500' onClick={createTaskHandler}>
            <h6>+</h6>
          </button>
        </article>
      </section>
      <section className='flex flex-row flex-wrap'>
        { content }
      </section>
    </>
  );
}

export default TasksDisplay;
