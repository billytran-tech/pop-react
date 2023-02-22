import React, { useMemo, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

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
  }, [connected, publicKey]);

  return <WalletMultiButton />;
}

export default Wallet;
