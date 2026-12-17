import {
  // createSelector,
  createSlice,
  PayloadAction
} from '@reduxjs/toolkit';
import { RootState } from '../store';

interface WalletStateType {
  isConnected: boolean;
  walletAddress: string | null;
  walletBalance: string;
}

const initialState: WalletStateType = {
  isConnected: false,
  walletAddress: null,
  walletBalance: '0'
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setWalletAddress: (state, action: PayloadAction<string | null>) => {
      state.walletAddress = action.payload;
    },
    setWalletBalance: (state, action: PayloadAction<string>) => {
      state.walletBalance = action.payload;
    },
    toggleConnectionStatus: (state) => {


      console.log('::::::::::::::::::::::: inside toggleConnectionStatus reducer');
      console.log('isConnected', state.isConnected);


      state.isConnected = !state.isConnected;
    }
  }
});

// actions
export const {
  setWalletAddress,
  setWalletBalance,
  toggleConnectionStatus
} = walletSlice.actions;

// selectors
export const getConnectionStatus = (state: RootState) => state.wallet.isConnected;
export const getWalletAddress = (state: RootState) => state.wallet.walletAddress;
export const getWalletBalance = (state: RootState) => state.wallet.walletBalance;

export default walletSlice.reducer;
