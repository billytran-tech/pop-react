import "../assets/styles/gametabs.css";
import solanaLogo from "../assets/img/solana_image_transparent.png";
import { useState } from "react";

import Interface from "./Interface";

function GameTabs() {
  const [accountItem, setAccountItem] = useState(1);

  return (
    <div className="game-tabs">
      <ul className="game-tabs-items">
        <li
          className={accountItem == 1 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(1);
          }}
        >
          0.1 SOL
        </li>
        <li
          className={accountItem == 2 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(2);
          }}
        >
          0.2 SOL
        </li>
        <li
          className={accountItem == 3 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(3);
          }}
        >
          0.3 SOL
        </li>
        <li
          className={accountItem == 4 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(4);
          }}
        >
          0.4 SOL
        </li>
        <li
          className={accountItem == 5 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(5);
          }}
        >
          1.0 SOL
        </li>
        <li
          className={accountItem == 6 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(6);
          }}
        >
          2.0 SOL
        </li>
        <li
          className={accountItem == 7 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(7);
          }}
        >
          3.0 SOL
        </li>
        <li
          className={accountItem == 8 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(8);
          }}
        >
          5.0 SOL
        </li>
        <li
          className={accountItem == 9 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(9);
          }}
        >
          8.0 SOL
        </li>
        <li
          className={accountItem == 10 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(10);
          }}
        >
          9.0 SOL
        </li>
      </ul>
    </div>
  );
}

export default GameTabs;
