import {
  createEntityAdapter,
  EntityState,
  // createSelector,
  createSlice,
  // PayloadAction
  type AsyncThunk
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
type GenericAsyncThunk = AsyncThunk<unknown, unknown, any>;
type PendingAction = ReturnType<GenericAsyncThunk['pending']>;
// type RejectedAction = ReturnType<GenericAsyncThunk['rejected']>;
type FulfilledAction = ReturnType<GenericAsyncThunk['fulfilled']>;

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
      getTasksResponse = await publicClient.readContract({
        account: walletAddress,
        address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
        abi: wagmiAbi,
        functionName: 'getTasks'
      });
    } catch (err) {
      console.log('getTasks: error from contract getTasks call', err);
      // NOTE: throw err?
      return [];
    }

    if (!getTasksResponse) {
      console.log('getTasks: no response from contract getTasks call');
      // NOTE: throw err here instead?
      return [];
    }

    return getTasksResponse.map((task) => ({
      id: String(task.id),
      content: task.content,
      isComplete: task.isComplete,
      createdAt: Number(task.createdAt),
      updatedAt: Number(task.updatedAt)
    }));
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
  async (arg: string, thunkApi): Promise<void> => {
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


    console.log('create task request', {
      request
    });


    const receipt = await walletClient.writeContractSync(request);


    console.log('create task receipt', {
      receipt
    });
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

export const updateTask = createAppAsyncThunk(
  'tasks/updateTask',
  async (arg: string, thunkApi): Promise<void> => {
    // get wallet address
    const walletAddress = getWalletAddress(thunkApi.getState());

    if (!walletAddress) {
      throw 'invalid wallet address';
    }

    // update task
    const { request } = await publicClient.simulateContract({
      account: walletAddress,
      address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
      abi: wagmiAbi,
      functionName: 'createTask',
      args: [arg]
    })


    console.log('update task request', {
      request
    });


    const receipt = await walletClient.writeContractSync(request);


    console.log('create task receipt', {
      receipt
    });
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
      .addCase(getTasks.fulfilled, (state, action) => {
        tasksAdapter.setAll(state, action.payload);
      })
      .addCase(getTasks.rejected, (state, action) => {
        state.status = 'rejected';
        state.error = action.error.message ?? 'Unknown Error';
      })
      .addCase(createTask.rejected, (state, action) => {
        state.status = 'rejected';
        state.error = action.error.message ?? 'Unknown Error';
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.status = 'rejected';
        state.error = action.error.message ?? 'Unknown Error';
      })
      .addMatcher<PendingAction>(
        (action) => action.type.endsWith('/pending'),
        (state, action) => {
          state.status = 'pending';
        }
      )
      .addMatcher<FulfilledAction>(
        (action) => action.type.endsWith('/fulfilled'),
        (state, action) => {
          state.status = 'fulfilled';
        }
      );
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
