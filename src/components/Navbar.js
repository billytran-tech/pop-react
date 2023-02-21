import React, { useState, useEffect, useRef } from "react";
import Wallet from "./Wallet";
import "../assets/styles/navbar.css";
import logo from "../assets/img/pop_logo.png";
import solanaLogo from "../assets/img/solana_image_transparent.png";
import dropdownArrow from "../assets/img/dropdown_arrow.png";
import axios from "axios";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  Transaction,
  SystemProgram,
} from "@solana/web3.js";

const appWallet = new PublicKey("7UZGSup16aafjtstBNJqxGkmT88xsFPji1FAxKUyg2Hp");

function Navbar({ walletContext, setWalletContext, credits, setCredits }) {
  const [dropDownOpen, setDropDownOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountItem, setAccountItem] = useState(1);
  const [walletSolBalance, setWalletSolBalance] = useState(0);
  const [history, setHistory] = useState();
  const [withdrawAmount, setWithdrawAmount] = useState();
  const [depositAmount, setDepositAmount] = useState(0);

  const menuRefOne = useRef();
  const menuRefTwo = useRef();
  const accountRef = useRef();

  const getWalletBalance = async () => {
    const accessToken = localStorage.getItem("pop-access-token");

    const walletBalanceResp = await axios.get(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/solanaBalance`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    console.log(
      "walletBalanceResp.data.solanaBalance.walletBalance",
      walletBalanceResp.data.solanaBalance.walletBalance
    );

    setWalletSolBalance(walletBalanceResp.data.solanaBalance.walletBalance); // Awful Naming
  };

  const getHistory = async () => {
    const accessToken = localStorage.getItem("pop-access-token");

    const historyResp = await axios.get(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/credits/history`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    console.log("History", historyResp);

    setHistory([]); // Awful Naming
  };

  const setPendingWithdraw = (event) => {
    console.log(event.target.value);
    setWithdrawAmount(event.target.value);
  };

  const setPendingDeposit = (event) => {
    // console.log(event.target.value);
    setDepositAmount(event.target.value);
  };

  // Buttons
  const deposit = async () => {
    const accessToken = localStorage.getItem("pop-access-token");
    const rBlockhashResp = await axios.get(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/recentBlockhash`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    console.log("BlockHash resp", rBlockhashResp);

    console.log("Deposit Amount", depositAmount);
    console.log(appWallet);
    console.log(walletContext.publicKey);

    const depositTx = new Transaction();
    const depositIx = SystemProgram.transfer({
      fromPubkey: walletContext.publicKey,
      toPubkey: appWallet,
      lamports: Number(depositAmount) * LAMPORTS_PER_SOL,
    });
    depositTx.add(depositIx);
    depositTx.feePayer = walletContext.publicKey;

    depositTx.recentBlockhash = rBlockhashResp.data.blockhash;

    console.log(walletContext);
    const result = await walletContext.signTransaction(depositTx);
    console.log(result.serialize().toString("base64"));

    const creditsToReceive = depositAmount;

    const depositResult = await axios.post(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/credits`,
      {
        creditDepositAmount: creditsToReceive,
        tx: result.serialize().toString("base64"),
      },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    setCredits(depositResult.data.balance);
  };

  const withdraw = async () => {
    console.log("Withdrawing Some Credits");
    const accessToken = localStorage.getItem("pop-access-token");

    const withdrawResp = await axios.post(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/credits/withdraw`,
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
      getWalletBalance().then((balance) => {
        console.log("Balance is", balance);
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
  }, [walletSolBalance, credits, walletContext]);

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
            {(credits / LAMPORTS_PER_SOL).toFixed(2)} Credits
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
                      <input
                        onChange={setPendingDeposit}
                        defaultValue="0"
                      ></input>
                      <button onClick={deposit}>Deposit</button>
                    </div>
                  </div>
                ) : accountItem == 2 ? (
                  <div className="withdraw-item">
                    <div style={{ display: "flex", flexDirection: "row" }}>
                      <h5>
                        Credit Balance:{" "}
                        {(credits / LAMPORTS_PER_SOL).toFixed(2)}{" "}
                      </h5>
                      <img
                        style={{ marginLeft: "10px", marginTop: "2px" }}
                        src={solanaLogo}
                      />
                    </div>
                    <div className="container">
                      <input
                        onChange={setPendingWithdraw}
                        defaultValue="0"
                      ></input>
                      <button onClick={withdraw}>Withdraw</button>
                    </div>
                    <h5>
                      {/* {(Number(withdrawAmount) / 100).toFixed(2)}) */}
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
