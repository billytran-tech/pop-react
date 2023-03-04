import React, { useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

require("@solana/wallet-adapter-react-ui/styles.css");

function Wallet({ setWalletContext }) {
  const {
    publicKey,
    signMessage,
    signTransaction,
    connected,
    connecting,
    disconnecting,
  } = useWallet();

  useEffect(() => {
    setWalletContext({
      publicKey,
      signMessage,
      signTransaction,
      connected,
      connecting,
      disconnecting,
    });
  }, [connected, publicKey, disconnecting]);

  return <WalletMultiButton />;
}

export default Wallet;
