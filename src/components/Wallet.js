import React, { useMemo, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import {
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";

require("@solana/wallet-adapter-react-ui/styles.css");

function Wallet({ setWalletContext }) {
  const { publicKey, signMessage, signTransaction, connected, connecting } =
    useWallet();

  useEffect(() => {
    setWalletContext({
      publicKey,
      signMessage,
      signTransaction,
      connected,
      connecting,
    });
  }, [connected]);

  return <WalletMultiButton />;
}

export default Wallet;
