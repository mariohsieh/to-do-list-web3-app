import TasksDisplay from '@/components/tasks-display';
import WalletButton from '@/components/wallet-button';

function Home() {
  return (
    <>
      <header className='flex flex-col items-center justify-center'>
        <h2>TO DO LIST WEB3 APP</h2>
      </header>
      <main className='min-h-screen bg-gray-900 flex flex-col items-center justify-start px-16 py-8'>
        <WalletButton></WalletButton>
        <TasksDisplay></TasksDisplay>
      </main>
    </>
  );
}

export default Home;
