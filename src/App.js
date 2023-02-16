import "./App.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Arena from "./components/Arena";
import Interface from "./components/Interface";
import { useEffect, useMemo, useState, useCallback } from "react";
import gameClient from "./getPopGameClient";
import logger from "loglevel";
import GameTabs from "./components/GameTabs";
// import Debug from "./components/Debug";

let client;
logger.setLevel(logger.levels.DEBUG);

// const PopGameState = {
//   starting: 0,
//   betting
// }

// PopGameState.starting == PopGameState[gameState]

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

  const getCurrentPlayers = () => {
    return players;
  };

  const gameStateFunctions = {
    setPopRoom,
    setPlayers,
    setBalloons,
    setGameState,
    setDarts,
    setPlayerSessionId,
    getCurrentPlayers,
    setBallistas,
  };

  useEffect(() => {
    console.log("Balloons in App", balloons);

    if (!loggedIn) {
      // If wallet is not connected
      // Show Wallet Connect Prompt
      // If Wallet is connected and there is a access token
      // Set logged in to true
      // If wallet is connected and there is no access token
      // Prompt signature for the message 'pop!' and send to the backend
      // Receive the access token back and put it in local storage
      // Set the state to logged in
    }

    if (!client) {
      client = gameClient.getPopGameClient(gameStateFunctions);
      console.log("PopRoom", gameClient);
    }
  }, []);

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
    <div className="App">
      <Navbar />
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
      />
    </div>
  );
}

export default App;
