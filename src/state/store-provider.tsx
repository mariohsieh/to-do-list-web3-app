'use client';

import { Suspense, useState } from 'react';
import { Provider } from 'react-redux';

import Loading from '@/app/loading';
import { StoreProviderPropType } from '@/types';
import { makeStore, AppStore } from './store';

function StoreProviderData({ children }: StoreProviderPropType) {
  // Create the store instance the first time this renders
  const [store] = useState<AppStore>(makeStore);

  return <Provider store={store}>{children}</Provider>;
}

function StoreProvider({ children }: StoreProviderPropType) {
  return (
    <Suspense fallback={<Loading></Loading>}>
      <StoreProviderData>{children}</StoreProviderData>
    </Suspense>
  );
}

export default StoreProvider;
