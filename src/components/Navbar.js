import React, { useState, useEffect, useRef } from "react";
import Wallet from "./Wallet";
import "../assets/styles/navbar.css";
import logo from "../assets/img/pop_logo.png";
import solanaLogo from "../assets/img/solana_image_transparent.png";
import dropdownArrow from "../assets/img/dropdown_arrow.png";
import axios from "axios";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

function Navbar({ walletContext, setWalletContext, credits, setCredits }) {
  const [dropDownOpen, setDropDownOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountItem, setAccountItem] = useState(1);
  const [walletSolBalance, setWalletSolBalance] = useState();
  const [history, setHistory] = useState();
  const [withdrawAmount, setWithdrawAmount] = useState();

  const menuRefOne = useRef();
  const menuRefTwo = useRef();
  const accountRef = useRef();

  const getWalletBalance = async () => {
    const accessToken = localStorage.getItem("pop-access-token");

    const walletBalanceResp = await axios.get(
      "http://localhost:2567/solanaBalance",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    setWalletSolBalance(walletBalanceResp.data.solanaBalance.walletBalance); // Awful Naming
  };

  const getHistory = async () => {
    const accessToken = localStorage.getItem("pop-access-token");

    const historyResp = await axios.get(
      "http://localhost:2567/credits/history",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    console.log("History", historyResp);

    setHistory([]); // Awful Naming
  };

  const setPendingWithdraw = (event) => {
    console.log(event.target.value);
    setWithdrawAmount(event.target.value);
  };

  // Buttons
  const deposit = async () => {
    console.log("Deposit Clicked");
  };

  const withdraw = async () => {
    console.log("Withdrawing Some Credits");
    const accessToken = localStorage.getItem("pop-access-token");

    console.log(accessToken);

    const withdrawResp = await axios.post(
      "http://localhost:2567/credits/withdraw",
      { withdrawAmount },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    console.log(withdrawResp);
  };

  useEffect(() => {
    let handler = (e) => {
      if (!accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    if (!walletSolBalance) {
      console.log("Fetching SOl Balance");

      const walletSolBalance = getWalletBalance().then((balance) => {
        console.log("Balance is", walletSolBalance);
      });
    }

    if (!history) {
      console.log("Fetching History");
      getHistory().then((history) => {
        setHistory(history);
      });
    }

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, [walletSolBalance]);

  return (
    <div className="navbar">
      <header className="navbar-header">
        <div className="logo-div">
          <img src={logo} />
        </div>

        <div className="navbar-balance">
          <button
            className={`balance-div menu-trigger ${
              dropDownOpen ? "opened" : "unopened"
            }`}
            onClick={() => {
              setDropDownOpen(!dropDownOpen);
            }}
            ref={menuRefOne}
          >
            <img src={solanaLogo} />
            {credits} Credits
            <ul
              className={`dropdown-menu ${
                dropDownOpen ? "active" : "inactive"
              }`}
            >
              <DropdownItem img={solanaLogo} text={"Solana"} />
            </ul>
            <img className="dropdown-arrow" src={dropdownArrow} />
          </button>
          <button
            className="game-wallet"
            onClick={() => {
              setAccountOpen(!accountOpen);
            }}
          >
            Wallet
          </button>
          <div
            className={`account-interface ${
              accountOpen ? "active" : "inactive"
            }`}
          >
            <div className="overlay"></div>
            <div className="account-interface-content" ref={accountRef}>
              <ul className="account-item-tabs">
                <li
                  className={accountItem == 1 ? `tab-active` : `tab`}
                  onClick={() => {
                    setAccountItem(1);
                  }}
                >
                  Deposit
                </li>
                <li
                  className={accountItem == 2 ? `tab-active` : `tab`}
                  onClick={() => {
                    setAccountItem(2);
                  }}
                >
                  Withdraw
                </li>
                <li
                  className={accountItem == 3 ? `tab-active` : `tab`}
                  onClick={() => {
                    setAccountItem(3);
                  }}
                >
                  History
                </li>
              </ul>
              <div className="account-item">
                {accountItem == 1 ? (
                  <div className="deposit-item">
                    <h5>
                      (Sol Balance: <img src={solanaLogo} />
                      {(walletSolBalance / LAMPORTS_PER_SOL).toFixed(2)}
                    </h5>
                    <div className="container">
                      <input defaultValue="0"></input>
                      <button onClick={deposit}>Deposit</button>
                    </div>
                  </div>
                ) : accountItem == 2 ? (
                  <div className="withdraw-item">
                    <h5>Credit Balance: {credits}</h5>
                    <div className="container">
                      <input
                        onChange={setPendingWithdraw}
                        defaultValue="0"
                      ></input>
                      <button onClick={withdraw}>Withdraw</button>
                    </div>
                    <h5>
                      (Sol: ~<img src={solanaLogo} />
                      {(Number(withdrawAmount) / 100).toFixed(2)})
                    </h5>
                  </div>
                ) : (
                  <table>
                    <tr>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Time</th>
                    </tr>
                    <tr>
                      <td>Withdraw</td>
                      <td>0.2 SOL</td>
                      <td> 11/11/11</td>
                    </tr>
                    <tr>
                      <td>Deposit</td>
                      <td>0.2 SOL</td>
                      <td> 11/11/11</td>
                    </tr>
                    <tr>
                      <td>Deposit</td>
                      <td>0.2 SOL</td>
                      <td> 11/11/11</td>
                    </tr>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
        <div id="wallet">
          <Wallet setWalletContext={setWalletContext} />
        </div>
      </header>
    </div>
  );
}

function DropdownItem(props) {
  return (
    <li className="dropdownItem">
      <img src={props.img}></img>
      <a>{props.text}</a>
    </li>
  );
}

export default Navbar;
