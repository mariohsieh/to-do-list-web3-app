import WalletButton from "@/components/wallet-button";

function Home() {
  return (
    <main className='min-h-screen bg-gray-900 flex flex-col items-center justify-start px-16 py-8'>
      <header className='flex flex-col items-center justify-center'>
        <h2>TO DO LIST WEB3 APP</h2>
      </header>
      <br /><br /><br /><br />
      <WalletButton></WalletButton>
    </main>
  );
}

export default Home;
