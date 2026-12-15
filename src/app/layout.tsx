import type { Metadata } from 'next';

import StoreProvider from '../store/store-provider';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'To Do List Web3 App',
  description: 'Create a to do list stored on the ethereum blockchain',
};

function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='en' data-scroll-behavior='smooth' className='h-full antialiased'>
      <body className='min-h-full flex flex-col'>
        <StoreProvider>
          { children }
        </StoreProvider>
      </body>
    </html>
  );
}

export default RootLayout;
