import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// import { RootState } from '../store';

interface WalletStateType {
  isConnected: boolean;
}

const initialState: WalletStateType = {
  isConnected: false
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {}
});

// actions
// export const { increment, decrement, incrementByAmount } = walletSlice.actions;

// selectors
// export const getConnectionStatus = (state: RootState) => state.wallet.isConnected;

export default walletSlice.reducer;
