import { useCallback, useMemo, useState } from "react";
import { ethers } from "ethers";
import { TokenFaucetABI } from "../contracts/TokenFaucetABI";

const contractAddress = process.env.REACT_APP_TOKEN_FAUCET_ADDRESS || "";

export function useTokenFaucet(
  provider: ethers.BrowserProvider | null,
  signer: ethers.Signer | null,
  address: string | null
) {
  const [listenerTs, setListenerTs] = useState(Date.now());

  const readContract = useMemo(() => {
    if (!provider || !contractAddress) return null;
    return new ethers.Contract(contractAddress, TokenFaucetABI, provider);
  }, [provider]);

  const writeContract = useMemo(() => {
    if (!signer || !contractAddress) return null;
    return new ethers.Contract(contractAddress, TokenFaucetABI, signer);
  }, [signer]);

  const readAll = useCallback(async () => {
    if (!readContract || !address) return null;
    const [name, symbol, decimals, totalSupply, balance, maxSupply, requestAvailable, nextRequest] = await Promise.all([
      readContract.name(),
      readContract.symbol(),
      readContract.decimals(),
      readContract.totalSupply(),
      readContract.balanceOf(address),
      readContract.MAX_SUPPLY(),
      readContract.isRequestAvailable(address),
      readContract.nextRequestTime(address),
    ]);
    return { name, symbol, decimals, totalSupply, balance, maxSupply, requestAvailable, nextRequest };
  }, [readContract, address]);

  const requestToken = useCallback(async () => {
    if (!writeContract) throw new Error("Wallet not connected");
    const tx = await writeContract.requestToken();
    await tx.wait();
    setListenerTs(Date.now());
    return tx;
  }, [writeContract]);

  const mint = useCallback(async (to: string, amount: string) => {
    if (!writeContract) throw new Error("Wallet not connected");
    const bn = ethers.parseUnits(amount, 18);
    const tx = await writeContract.mint(to, bn);
    await tx.wait();
    setListenerTs(Date.now());
    return tx;
  }, [writeContract]);

  const transfer = useCallback(async (to: string, amount: string) => {
    if (!writeContract) throw new Error("Wallet not connected");
    const bn = ethers.parseUnits(amount, 18);
    const tx = await writeContract.transfer(to, bn);
    await tx.wait();
    setListenerTs(Date.now());
    return tx;
  }, [writeContract]);

  const allowance = useCallback(async (owner: string, spender: string) => {
    if (!readContract) throw new Error("Contract not available");
    return await readContract.allowance(owner, spender);
  }, [readContract]);

  return {
    contractAddress,
    address,
    listenerTs,
    readAll,
    requestToken,
    mint,
    transfer,
    allowance,
  };
}
