import {
  // createSelector,
  createSlice,
  PayloadAction
} from '@reduxjs/toolkit';
import type { Address } from 'viem';

import { RootState } from '../store';

interface WalletStateType {
  isConnected: boolean;
  walletAddress: Address | null;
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
    setWalletAddress: (state, action: PayloadAction<Address | null>) => {
      state.walletAddress = action.payload;
    },
    setWalletBalance: (state, action: PayloadAction<string>) => {
      state.walletBalance = action.payload;
    },
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    }
  }
});

// actions
export const {
  setWalletAddress,
  setWalletBalance,
  setConnectionStatus
} = walletSlice.actions;

// selectors
export const getConnectionStatus = (state: RootState) => state.wallet.isConnected;
export const getWalletAddress = (state: RootState) => state.wallet.walletAddress;
export const getWalletBalance = (state: RootState) => state.wallet.walletBalance;

export default walletSlice.reducer;
