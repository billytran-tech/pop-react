import "./App.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Arena from "./components/Arena";
import Interface from "./components/Interface";
import { useEffect, useMemo, useState, useCallback } from "react";
import getPopGameClient from "./getPopGameClient";
import logger from "loglevel";
import Debug from "./components/Debug";
let client;
logger.setLevel(logger.levels.DEBUG);
function App() {
  const [playing, setPlaying] = useState(false);
  const [betting, setBetting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [balloons, setBalloons] = useState({});
  const [bet, setBet] = useState(0);
  const [players, setPlayers] = useState({});
  const [credits, setCredits] = useState(0);
  const [player, setPlayer] = useState({});

  const gameStateFunctions = {
    setPlayers,
    setBalloons,
  };

  useEffect(() => {
    if (!client) {
      client = getPopGameClient(gameStateFunctions);
    }
  }, []);

  return (
    <div className="App">
      <Navbar />
      <Sidebar />
      <Arena />
      <Debug players={players} balloons={balloons} />
      <Interface player={player} />
    </div>
  );
}

export default App;
