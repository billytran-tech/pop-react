import { useState, useEffect, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import logger from "loglevel";
import { WalletProvider, ConnectionProvider } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import * as buffer from "buffer";
import { Home, Leaderboard, Room, SignUp } from "./pages";
import { gamblingAudio } from "./data/audios";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

logger.setLevel(logger.levels.DEBUG);

window.Buffer = buffer.Buffer;

function App() {
    const appRef = useRef();
    const musicVolume = useSelector(state => state.app.musicVolume);
    const [isPlayed, setIsPlayed] = useState(false);

    const network = WalletAdapterNetwork.Mainnet;
    const endpoint = "https://polished-green-meadow.solana-mainnet.quiknode.pro/1f6da89ca415d7fc83e2173513ed2f81dd0780b8/";
    const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter({ network })], [network]);

    useEffect(() => {
        appRef.current.addEventListener("click", playGamblingAudio);
    }, [appRef]);

    useEffect(() => {
        appRef.current.setAttribute("music-volume", musicVolume);
        gamblingAudio.volume = musicVolume / 100;
    }, [musicVolume]);

    const playGamblingAudio = () => {
        if (isPlayed) return;

        gamblingAudio.volume = appRef.current.getAttribute("music-volume") / 100;
        gamblingAudio.loop = true;
        const gamblingAudioPromise = gamblingAudio.play();
        if (gamblingAudioPromise) {
            gamblingAudioPromise.catch(e => {}).then(() => {});
        }

        setIsPlayed(true);
    };

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>
                    <div className="App" ref={appRef}>
                        <BrowserRouter>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/signup" element={<SignUp />} />
                                <Route path="/leaderboard" element={<Leaderboard />} />
                                <Route path="/room/*" element={<Room />} />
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
