import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { useTokenFaucet } from './hooks/useTokenFaucet';
import './App.css';

function formatSeconds(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h ${m}m ${s}s`;
}

function App() {
  const [output, setOutput] = useState('');
  const [readState, setReadState] = useState<any>(null);
  const [requestCountdown, setRequestCountdown] = useState('');
  const [mintTo, setMintTo] = useState('');
  const [mintAmount, setMintAmount] = useState('100');
  const [transferTo, setTransferTo] = useState('');
  const [transferAmount, setTransferAmount] = useState('10');

  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [address, setAddress] = useState<string | null>(null);

  const faucet = useTokenFaucet(provider, signer, address);
  const isConnected = !!address;

  const connect = async () => {
    if (!(window as any).ethereum) {
      setOutput('MetaMask not found');
      return;
    }
    try {
      const ethProvider = new ethers.BrowserProvider((window as any).ethereum, 'any');
      await (ethProvider as any).send('eth_requestAccounts', []);
      const ethSigner = await ethProvider.getSigner();
      const userAddress = await ethSigner.getAddress();
      setProvider(ethProvider);
      setSigner(ethSigner);
      setAddress(userAddress);
      setOutput(`Connected ${userAddress}`);

      (window as any).ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length === 0) {
          setAddress(null);
          setSigner(null);
          setOutput('Disconnected');
        } else {
          setAddress(accounts[0]);
        }
      });

      (window as any).ethereum.on('chainChanged', () => window.location.reload());
    } catch (err: any) {
      setOutput('Connect error: ' + (err.message || String(err)));
    }
  };

  const disconnect = () => {
    setAddress(null);
    setSigner(null);
    setProvider(null);
    setReadState(null);
    setRequestCountdown('');
    setOutput('Disconnected');
  };

  const updateData = async () => {
    if (!faucet || !isConnected) return;
    try {
      const data = await faucet.readAll();
      if (!data) return;
      setReadState(data);
      if (!data.requestAvailable && data.nextRequest.toNumber() > 0) {
        setRequestCountdown(formatSeconds(data.nextRequest.toNumber()));
      } else {
        setRequestCountdown('available now');
      }
    } catch (error: any) {
      setOutput('Read failed: ' + (error?.data?.message || error?.message || String(error)));
    }
  };

  useEffect(() => {
    updateData();
  }, [isConnected, faucet?.listenerTs]);

  const request = async () => {
    if (!faucet) return;
    setOutput('Sending requestToken...');
    try {
      await faucet.requestToken();
      setOutput('requestToken succeeded');
      await updateData();
    } catch (error: any) {
      setOutput('requestToken failed: ' + (error?.data?.message || error?.message || String(error)));
    }
  };

  const mintTokens = async () => {
    if (!faucet) return;
    setOutput('Mint transaction running...');
    try {
      await faucet.mint(mintTo, mintAmount);
      setOutput('mint succeeded');
      await updateData();
    } catch (error: any) {
      setOutput('mint failed: ' + (error?.data?.message || error?.message || String(error)));
    }
  };

  const transferTokens = async () => {
    if (!faucet) return;
    setOutput('Transfer transaction running...');
    try {
      await faucet.transfer(transferTo, transferAmount);
      setOutput('transfer succeeded');
      await updateData();
    } catch (error: any) {
      setOutput('transfer failed: ' + (error?.data?.message || error?.message || String(error)));
    }
  };

  return (
    <div className='App'>
      <h1>Token Faucet (ERC20)</h1>
      {isConnected ? (
        <div>
          <p>Connected: {address}</p>
          <button onClick={disconnect}>Disconnect</button>
        </div>
      ) : (
        <div>
          <button onClick={connect}>Connect MetaMask</button>
        </div>
      )}

      <hr />
      <button onClick={updateData} disabled={!isConnected}>
        Refresh Read Data
      </button>

      <div className='data-grid'>
        <div>Name: {readState?.name || '-'}</div>
        <div>Symbol: {readState?.symbol || '-'}</div>
        <div>Decimals: {readState?.decimals || '-'}</div>
        <div>Total Supply: {readState?.totalSupply?.toString() || '-'}</div>
        <div>Balance: {readState?.balance?.toString() || '-'}</div>
        <div>Max Supply: {readState?.maxSupply?.toString() || '-'}</div>
        <div>Request Available: {readState?.requestAvailable ? 'Yes' : 'No'}</div>
        <div>Next Request In: {requestCountdown || '-'}</div>
      </div>

      <hr />
      <section>
        <h2>Writes</h2>
        <button onClick={request} disabled={!isConnected}>
          requestToken()
        </button>

        <h3>mint(to, amount)</h3>
        <input value={mintTo} placeholder='recipient address' onChange={(e) => setMintTo(e.target.value)} />
        <input value={mintAmount} placeholder='amount in tokens' onChange={(e) => setMintAmount(e.target.value)} />
        <button onClick={mintTokens} disabled={!isConnected}>Mint</button>

        <h3>transfer(to, amount)</h3>
        <input value={transferTo} placeholder='recipient address' onChange={(e) => setTransferTo(e.target.value)} />
        <input value={transferAmount} placeholder='amount in tokens' onChange={(e) => setTransferAmount(e.target.value)} />
        <button onClick={transferTokens} disabled={!isConnected}>Transfer</button>
      </section>
      <hr />
      <pre>{output}</pre>
    </div>
  );
}

export default App;

