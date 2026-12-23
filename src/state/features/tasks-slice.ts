import {
  createEntityAdapter,
  EntityState,
  // createSelector,
  createSlice,
  // PayloadAction
} from '@reduxjs/toolkit';

import { RootState } from '../store';
import { createAppAsyncThunk } from '@/state/with-types';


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
export const fetchTasks = createAppAsyncThunk(
  'tasks/fetchTasks',
  async () => {
    // const response = await client.get<Post[]>('/fakeApi/posts');
    // return response.data;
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
export const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {},
  selectors: {
    selectTasksStatus: (tasksState: TasksState) => tasksState.status,
    selectTasksError: (tasksState: TasksState) => tasksState.error
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = 'pending';
      })
      .addCase(fetchTasks.fulfilled, (state) => {
        state.status = 'fulfilled';
      })
      .addCase(fetchTasks.rejected, (state) => {
        state.status = 'rejected';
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
} = taskSlice.selectors;

// reducer
export default taskSlice.reducer;
