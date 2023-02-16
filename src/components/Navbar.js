import React, { useState, useEffect, useRef } from "react";
import Wallet from "./Wallet";
import "../assets/styles/navbar.css";
import logo from "../assets/img/pop_logo.png";
import solanaLogo from "../assets/img/solana_image_transparent.png";
import dropdownArrow from "../assets/img/dropdown_arrow.png";
import { useWallet } from "@solana/wallet-adapter-react";

function Navbar({ setWalletContext }) {
  const [dropDownOpen, setDropDownOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountItem, setAccountItem] = useState(1);

  const menuRefOne = useRef();
  const menuRefTwo = useRef();
  const accountRef = useRef();

  useEffect(() => {
    let handler = (e) => {
      if (!accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  });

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
            0.000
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
                      10.910)
                    </h5>
                    <div className="container">
                      <input defaultValue="0"></input>
                      <button>Deposit</button>
                    </div>
                  </div>
                ) : accountItem == 2 ? (
                  <div className="withdraw-item">
                    <h5>
                      (Sol Balance: <img src={solanaLogo} />
                      10.910)
                    </h5>
                    <div className="container">
                      <input defaultValue="0"></input>
                      <button>Withdraw</button>
                    </div>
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
