import logo from "./logo.svg";
import { useState } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Arena from "./components/Arena";
import Interface from "./components/Interface";
import * as Colyseus from "colyseus.js";

function App() {
  const [playing, setPlaying] = useState(false); // interface, arena
  const [betting, setBetting] = useState(false); // interface, arena
  const [starting, setStarting] = useState(false); // interface, arena
  const [balloons, setBalloons] = useState(0); // arena, interface
  const [bet, setBet] = useState(0); // interface
  const [players, setPlayers] = useState(0); // arena, interface
  const [credits, setCredits] = useState(0); // interface,

  return (
    <div className="App">
      <Navbar />
      <Sidebar />
      <Arena
        playing={playing}
        betting={betting}
        starting={starting}
        balloons={balloons}
        players={players}
      />
      <Interface
        credits={credits}
        players={players}
        bet={bet}
        balloons={balloons}
        starting={starting}
        betting={betting}
        playing={playing}
      />
    </div>
  );
}

export default App;
