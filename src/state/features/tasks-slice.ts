import {
  createEntityAdapter,
  EntityState,
  // createSelector,
  createSlice,
  // PayloadAction
} from '@reduxjs/toolkit';
import type { Address } from 'viem';

import { RootState } from '../store';
import { createAppAsyncThunk } from '@/state/with-types';
import {
  publicClient,
  walletClient
} from '@/libraries/wallet';
import { wagmiAbi } from '@/abi/to-do-list';
import { getWalletAddress } from '@/state/features/wallet-slice';
import { wallet } from 'viem/tempo/actions';


////////////////////////////////////////////////////
// define types
////////////////////////////////////////////////////
interface Task {
  id: string;
  content: string;
  isComplete: boolean;
  createdAt: number;
  updatedAt: number;
};

interface TasksState extends EntityState<Task, string> {
  status: 'idle' | 'pending' | 'fulfilled' | 'rejected';
  error: string | null;
}


////////////////////////////////////////////////////
// define thunks
////////////////////////////////////////////////////
// const BASE_REQUEST = {
//   address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
//   abi: wagmiAbi
// };

async function getTasksFromContract(walletAddress: Address): Promise<Task[]> {
  const getTasksResponse = await publicClient.readContract({
    account: walletAddress,
    address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    abi: wagmiAbi,
    functionName: 'getTasks'
  });

  return getTasksResponse.map((task) => ({
    id: String(task.id),
    content: task.content,
    isComplete: task.isComplete,
    createdAt: Number(task.createdAt),
    updatedAt: Number(task.updatedAt)
  }));
}

export const getTasks = createAppAsyncThunk(
  'tasks/getTasks',
  async (arg, thunkApi): Promise<Task[]> => {
    // get wallet address
    const walletAddress = getWalletAddress(thunkApi.getState());

    if (!walletAddress) {
      return [];
    }

    let getTasksResponse;

    try {
      getTasksResponse = await getTasksFromContract(walletAddress);
    } catch (err) {
      console.log('getTasks: error from contract getTasks call', err);
      // throw err;
      return [];
    }

    if (!getTasksResponse) {
      console.log('getTasks: no response from contract getTasks call');
      // throw err;
      return [];
    }

    return getTasksResponse;
  },
  {
    condition(arg, thunkApi) {
      const tasksStatus = selectTasksStatus(thunkApi.getState());
      if (tasksStatus === 'pending') {
        return false;
      }
    }
  }
);


export const createTask = createAppAsyncThunk(
  'tasks/createTask',
  async (arg: string, thunkApi): Promise<Task[]> => {
    // get wallet address
    const walletAddress = getWalletAddress(thunkApi.getState());

    if (!walletAddress) {
      throw 'invalid wallet address';
    }

    // create tasks
    const { request } = await publicClient.simulateContract({
      account: walletAddress,
      address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
      abi: wagmiAbi,
      functionName: 'createTask',
      args: [arg]
    })
    const receipt = await walletClient.writeContractSync(request);

    // NOTE: what does the success response look like?
    // does it have the whole task
    console.log('create task receipt', {
      receipt,
      request
    });

    // get all tasks after new task is added
    // then return array of tasks
    let getTasksResponse;

    try {
      getTasksResponse = await getTasksFromContract(walletAddress);
    } catch (err) {
      console.log('createTask: error getting all tasks from blockchain', err);
      // throw err;
      return [];
    }

    if (!getTasksResponse) {
      console.log('createTask: no response from getTasks from blockchain call');
      // throw err;
      return [];
    }

    return getTasksResponse;
  },
  {
    condition(arg, thunkApi) {
      const tasksStatus = selectTasksStatus(thunkApi.getState());
      if (tasksStatus === 'pending') {
        return false;
      }
    }
  }
);


////////////////////////////////////////////////////
// set initial values
////////////////////////////////////////////////////
const tasksAdapter = createEntityAdapter<Task>({
  // NOTE: comment out sort logic for now
  // sortComparer: (a, b) => b.date.localeCompare(a.date)
});

const initialState: TasksState = tasksAdapter.getInitialState({
  status: 'idle',
  error: null
});


///////////////////////////////////////////////////
// create state slice and pass in the initial state
////////////////////////////////////////////////////
export const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {},
  selectors: {
    selectTasksStatus: (tasksState: TasksState) => tasksState.status,
    selectTasksError: (tasksState: TasksState) => tasksState.error
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTasks.pending, (state, action) => {
        state.status = 'pending';
      })
      .addCase(getTasks.fulfilled, (state, action) => {
        state.status = 'fulfilled';


        console.log('getTasks.fulfilled', {
          state,
          action
        });


        tasksAdapter.setAll(state, action.payload);
      })
      .addCase(getTasks.rejected, (state, action) => {
        state.status = 'rejected';
        state.error = action.error.message ?? 'Unknown Error';
      })
      .addCase(createTask.pending, (state, action) => {
        state.status = 'pending';
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.status = 'fulfilled';


        console.log('createTask.fulfilled', {
          state,
          action
        });


        tasksAdapter.setAll(state, action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.status = 'rejected';
        state.error = action.error.message ?? 'Unknown Error';
      })
  }
});


///////////////////////////////////////////////////
// exports
////////////////////////////////////////////////////
// actions

// selectors
// entity adapter selectors
export const {
  selectAll: selectAllTasks,
  selectById: selectTaskById,
  selectIds: selectTaskIds
} = tasksAdapter.getSelectors((state: RootState) => state.tasks);

export const {
  selectTasksStatus,
  selectTasksError
} = tasksSlice.selectors;

// reducer
export default tasksSlice.reducer;
