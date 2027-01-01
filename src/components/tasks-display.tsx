'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';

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
import checkIcon from '../../public/check-icon.svg';
import editIcon from '../../public/edit-icon.svg';
import deleteIcon from '../../public/delete-icon.svg';
import cancelIcon from '../../public/cancel-icon.svg';
import saveIcon from '../../public/save-icon.svg';

interface TaskExcerptProps {
  taskId: string;
  isActive: boolean;
  onEdit: (index: number | null) => void;
}

function TaskExcerpt({
  taskId,
  isActive,
  onEdit
}: TaskExcerptProps) {
  // use taskId to get task
  const task = useAppSelector(state => selectTaskById(state, taskId));

  const [taskText, setTaskText] = useState<string>(task.content);

  const cancelEditHandler = () => {
    console.log('cancel edit');

    setTaskText(task.content);
    onEdit(null);
  };

  let taskContent: React.ReactNode;

  if (isActive) {
    taskContent =
      <>
        <input type='text' value={taskText} placeholder={task.content} className='w-full text-3xl cursor-text bg-white border p-1' onChange={(e) => setTaskText(e.target.value)} />
        <div className='flex flex-row justify-between'>
          <Image src={cancelIcon} alt='cancel icon' className='size-6 text-black cursor-pointer' onClick={cancelEditHandler} />
          <Image src={saveIcon} alt='save icon' className='size-6 text-black cursor-pointer' onClick={() => {}} />
        </div>
      </>;
  } else {
    taskContent = <p className='text-3xl border border-gold p-1'>{taskText}</p>;
  }

  return (
    <article className='task-container flex flex-col justify-start w-80 h-80 border m-2 px-2 py-2 bg-gold border-gold text-black' key={task.id}>
      <div className='flex flex-row justify-end'>
        <Image src={editIcon} alt='edit icon' className='size-6 text-black cursor-pointer' onClick={() => onEdit(parseInt(taskId))} />
        <Image src={checkIcon} alt='check icon' className='size-6 text-black cursor-pointer' />
        <Image src={deleteIcon} alt='delete icon' className='size-6 text-black cursor-pointer' />
      </div>
      <div className='mt-2'>
        {taskContent}
      </div>
      <div className='mt-auto'>
        <p>Created on: {task.createdAt}</p>
        <p>Last updated: {task.updatedAt}</p>
      </div>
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
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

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
      dispatch(getTasks());
      setTaskValue('');
    }
  };

  const enableEditHandler = (index: number | null): void => {
    console.log('enableEditHandler index', index);
    setActiveIndex(index);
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
      <TaskExcerpt key={id} taskId={id} isActive={activeIndex === parseInt(id)} onEdit={enableEditHandler} />
    ));
  }

  return (
    <>
      <section className=''>
        <h4>Task Actions</h4>
        <article className='flex flex-row justify-between'>
          <input type='search' placeholder='type a task' value={taskValue} onChange={(event) => setTaskValue(event.target.value)} className='border mr-2 px-4 py-2' />
          <button className='cursor-pointer ml-2 px-4 py-2 bg-blue border-blue' onClick={createTaskHandler}>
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
