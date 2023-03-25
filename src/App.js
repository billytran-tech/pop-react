import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useMemo } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import logger from "loglevel";
import { WalletProvider, ConnectionProvider } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import * as buffer from "buffer";
import Home from "./pages/Home";
import SignUp from "./pages/Signup";
import Leaderboard from "./pages/Leaderboard";

logger.setLevel(logger.levels.DEBUG);

window.Buffer = buffer.Buffer;

function App() {
    const network = WalletAdapterNetwork.Mainnet;
    const endpoint = "https://polished-green-meadow.solana-mainnet.quiknode.pro/1f6da89ca415d7fc83e2173513ed2f81dd0780b8/";
    const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter({ network })], [network]);

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>
                    <div className="App">
                        <BrowserRouter>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/signup" element={<SignUp />} />
                                <Route path="/leaderboard" element={<Leaderboard />} />
                                <Route path="/*" element={<Home />} />
                            </Routes>
                        </BrowserRouter>
                    </div>
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
}

export default App;
