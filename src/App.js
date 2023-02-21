import "./App.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Arena from "./components/Arena";
import Interface from "./components/Interface";
import { useEffect, useMemo, useState } from "react";
import gameClient from "./getPopGameClient";
import logger from "loglevel";
import {
  WalletProvider,
  ConnectionProvider,
} from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import axios from "axios";
import { Buffer } from "buffer";
import bs58 from "bs58";
import * as buffer from "buffer";

let client;
logger.setLevel(logger.levels.DEBUG);

// const PopGameState = {
//   starting: 0,
//   betting
// }

// PopGameState.starting == PopGameState[gameState]

window.Buffer = buffer.Buffer;

function App() {
  const [gameState, setGameState] = useState("purgatory"); // starting, betting, ...
  const [balloons, setBalloons] = useState();
  const [bet, setBet] = useState(0);
  const [players, setPlayers] = useState({}); // All of the players
  const [credits, setCredits] = useState(0);
  const [playerSessionId, setPlayerSessionId] = useState(); // This player
  const [darts, setDarts] = useState({});
  const [ballistas, setBallistas] = useState({
    topLeftCorner: 0,
    topRightCorner: 0,
    bottomRightCorner: 0,
    bottomLeftCorner: 0,
  });
  const [popRoom, setPopRoom] = useState();
  const [loggedIn, setLoggedIn] = useState(false);
  const [walletContext, setWalletContext] = useState();
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [accessToken, setAccessToken] = useState();
  const [winningPlayer, setWinningPlayer] = useState();
  const [bettingEndsAt, setBettingEndsAt] = useState();

  // TODO: Move this out of here
  const network = WalletAdapterNetwork.Mainnet;
  const endpoint =
    "https://polished-green-meadow.solana-mainnet.quiknode.pro/1f6da89ca415d7fc83e2173513ed2f81dd0780b8/";
  const wallets = useMemo(
    () => [new PhantomWalletAdapter(), new SolflareWalletAdapter({ network })],
    [network]
  );

  const getCurrentPlayers = () => {
    return players;
  };

  // Alot of these can probably be combined into a signgle object
  // That way we wouldn't have so many darn sets
  const gameStateFunctions = {
    setPopRoom,
    setPlayers,
    setBalloons,
    setGameState,
    setDarts,
    setPlayerSessionId,
    getCurrentPlayers,
    setBallistas,
    setCredits,
    setWinningPlayer,
    setBettingEndsAt,
  };

  useEffect(() => {
    // TODO: Move this flow to another file. Cluttering up this file
    // If we're not logged in try to do the login flow
    if (!loggedIn && walletContext) {
      console.log("Wallet Context", walletContext);

      if (walletContext.connected && walletContext.publicKey) {
        // Check if the access token is in localstorage
        const accessToken = localStorage.getItem("pop-access-token");

        if (accessToken) {
          // Probably need to check if the jwt is expired
          setAccessToken(accessToken);
          setLoggedIn(true);
        } else {
          const message = new TextEncoder().encode(
            "pop!012345678901234567890123456789"
          );

          walletContext.signMessage(message).then((signature) => {
            axios
              .post(
                `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/doLogin`,
                {
                  publicKey: walletContext.publicKey.toBase58(),
                  signature: bs58.encode(signature),
                }
              )
              .then((loginResp) => {
                // If successful set jwt in local storage and set logged in
                if (loginResp.data?.accessToken) {
                  localStorage.setItem(
                    "pop-access-token",
                    loginResp.data.accessToken
                  );
                  setLoggedIn(true);
                }
              });
          });
        }
      }
    }

    if (loggedIn) {
      // Get Credit Balance
      const accessToken = localStorage.getItem("pop-access-token");
      axios
        .get(
          `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/credits`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        )
        .then((resp) => {
          console.log("balance", resp);
          setCredits(resp.data.balance);
        });
    }

    if (!client) {
      client = gameClient.getPopGameClient(gameStateFunctions);
      console.log("PopRoom", gameClient);
    }
  }, [walletContext, loggedIn]);

  const markPoppedAnimationRun = (balloon) => {
    balloon.poppedAnimationRun = true;

    setBalloons((currentBalloons) => {
      return {
        ...currentBalloons,
        [balloon.label]: balloon,
      };
    });
  };

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="App">
            <Navbar
              credits={credits}
              setCredits={setCredits}
              walletContext={walletContext}
              setWalletContext={setWalletContext}
            />
            <Sidebar />
            <Arena
              players={players}
              balloons={balloons}
              ballistas={ballistas}
              darts={darts}
              setAnimationRun={markPoppedAnimationRun}
              gameState={gameState}
              player={players[playerSessionId]}
              roomClient={popRoom}
              // This feels wrong
            />
            {/* <Debug players={players} balloons={balloons} /> */}
            <Interface
              gameState={gameState}
              player={players[playerSessionId]}
              roomClient={popRoom}
              credits={credits}
              winningPlayer={winningPlayer}
              bettingEndsAt={bettingEndsAt}
            />
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default App;
