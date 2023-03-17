import { useState, useEffect, useRef, useCallback, useContext } from "react";
import Wallet from "./Wallet";
import "../assets/styles/navbar.css";
import loadingImage from "../assets/img/loading_wheel.gif";
import confirmedImage from "../assets/img/black_check.png";
import hamburger from "../assets/img/hamburger.png";
import axios from "axios";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  Transaction,
  SystemProgram,
} from "@solana/web3.js";
import logger from "loglevel";
import { capitalize } from "lodash";
import { GlobalContext } from "../context/globalContext";
import depositSound from "../assets/sounds/deposit_sound.mp3";
import profileImage from "../assets/img/profile.svg";

const appWallet = new PublicKey("7UZGSup16aafjtstBNJqxGkmT88xsFPji1FAxKUyg2Hp");

let history;

const getFormattedDate = (parsedDate) => {
  console.log("Parse date", parsedDate);
  const date = new Date(parsedDate);

  return `${(date.getMonth() + 1).toString().padStart(2, "0")}/${date
    .getFullYear()
    .toString()}`;
};

function Navbar({ walletContext, setWalletContext, credits, setCredits }) {
  const depositAudio = new Audio(depositSound);

  const [dropDownOpen, setDropDownOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountItem, setAccountItem] = useState(1);
  const [loading, setLoading] = useState(false);
  const [depositConfirmed, setDepositConfirmed] = useState(false);
  const [withdrawConfirmed, setWithdrawConfirmed] = useState(false);
  const [transactionError, setTransactionError] = useState(false);
  const [walletSolBalance, setWalletSolBalance] = useState(0);
  // const [history, setHistory] = useState();
  const [withdrawAmount, setWithdrawAmount] = useState();
  const [depositAmount, setDepositAmount] = useState(0);

  const { state, dispatch } = useContext(GlobalContext);
  const handleMenuOpen = useCallback(() => {
    dispatch({
      type: 'TOGGLE',
    });
  }, [dispatch]);

  const accountRef = useRef();

  const getWalletBalance = async () => {
    const accessToken = localStorage.getItem("pop-access-token");

    const walletBalanceResp = await axios.get(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/api/solanaBalance`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    setWalletSolBalance(walletBalanceResp.data.solanaBalance.walletBalance); // Awful Naming
  };

  const getHistory = () => {
    logger.debug(`Fetching history from backend`);

    if (!history) {
      history = [];
    }
    const accessToken = localStorage.getItem("pop-access-token"); // Move this out

    const historyResp = axios.get(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/api/credits/history`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    return historyResp;
  };

  const setPendingWithdraw = (event) => {
    setWithdrawAmount(event.target.value);
  };

  const setPendingDeposit = (event) => {
    setDepositAmount(event.target.value);
  };

  // Buttons
  const deposit = async () => {
    depositAudio.play();

    setLoading(true);
    const accessToken = localStorage.getItem("pop-access-token");
    setTransactionError(true);

    const rBlockhashResp = await axios.get(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/api/recentBlockhash`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!rBlockhashResp) {
      setTransactionError(true);
    } else {
      setTransactionError(false);
    }

    const depositTx = new Transaction();
    const depositIx = SystemProgram.transfer({
      fromPubkey: walletContext.publicKey,
      toPubkey: appWallet,
      lamports: Number(depositAmount) * LAMPORTS_PER_SOL,
    });
    depositTx.add(depositIx);
    depositTx.feePayer = walletContext.publicKey;
    depositTx.recentBlockhash = rBlockhashResp.data.blockhash;
    const result = await walletContext.signTransaction(depositTx);

    if (!result) {
      setTransactionError(true);
    } else {
      setTransactionError(false);
    }

    const creditsToReceive = depositAmount;

    const depositResult = await axios.post(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/api/credits`,
      {
        creditDepositAmount: creditsToReceive,
        tx: result.serialize().toString("base64"),
      },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    if (!depositResult) {
      setTransactionError(true);
    } else {
      setTransactionError(false);
    }

    setCredits(depositResult.data.balance);
    setLoading(false);
    setDepositConfirmed(true);

    setTimeout(() => {
      setDepositConfirmed(false);
      setTransactionError(false);
    }, 2000);
  };

  const withdraw = async () => {
    setLoading(true);
    const accessToken = localStorage.getItem("pop-access-token");
    setTransactionError(true);

    const withdrawResp = await axios.post(
      `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/credits/withdraw`,
      { withdrawAmount: withdrawAmount },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    if (!withdrawResp || withdrawResp.data.err) {
      setTransactionError(true);
    } else {
      setTransactionError(false);
      setCredits(withdrawResp.data.remainingBalance);
    }

    setLoading(false);
    setWithdrawConfirmed(true);
    setTimeout(() => {
      setWithdrawConfirmed(false);
      setTransactionError(false);
    }, 2000);
  };

  useEffect(() => {
    let handler = (e) => {
      if (!accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    if (!walletSolBalance) {
      getWalletBalance();
    }

    if (!history) {
      getHistory().then((historyResp) => {
        history = historyResp.data.history.slice(0, 4);
      });
    }

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, [walletContext?.connected]);

  const handleSignUp = useCallback(() => {
    dispatch({
      type: 'SignUp',
    });
  }, [dispatch]);

  return (
    <div className="navbar d-flex flex-column">
      <header className="navbar-header">
        <div className="wrapper">
          <div className="menu-container">
            <img
              src={hamburger}
              alt="arrow"
              className="menu-toggle"
              onClick={() => { handleMenuOpen() }}
            />
          </div>
        </div>
        <div className="logo-div">
          <div></div>
        </div>

        <div className="account">
          <button
            className="wallet-container"
            onClick={() => {
              if (!accountOpen) {
                getWalletBalance();
              }
              setAccountOpen(!accountOpen);
            }}
          >
            <p>Wallet</p>
          </button>
          <div className="balance-container">
            {/* <div className="expand-arrow"></div> */}
            <div className="balance">
              <div className="solana-image"></div>
              <p>{(credits / LAMPORTS_PER_SOL).toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div
          className={`account-interface ${accountOpen ? "active" : "inactive"}`}
        >
          <div className="overlay"></div>
          <div className="account-interface-content" ref={accountRef}>
            <ul className="account-item-tabs">
              <li
                className={accountItem == 1 ? `tab-active one` : `tab one`}
                onClick={() => {
                  setAccountItem(1);
                }}
              >
                <p>Deposit</p>
              </li>
              <li
                className={accountItem == 2 ? `tab-active two` : `tab two`}
                onClick={() => {
                  setAccountItem(2);
                }}
              >
                <p>Withdraw</p>
              </li>
              <li
                className={accountItem == 3 ? `tab-active three` : `tab three`}
                onClick={() => {
                  setAccountItem(3);
                }}
              >
                <p>History</p>
              </li>
            </ul>
            <div className="account-item">
              {accountItem == 1 ? (
                <div className="deposit-item">
                  <div className="current-balance">
                    <p>Sol Balance:</p>
                    <div>
                      <div className="solana-image"></div>
                      <p>{(walletSolBalance / LAMPORTS_PER_SOL).toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="input-container">
                    <input
                      onChange={setPendingDeposit}
                      defaultValue="0"
                    ></input>
                    {!transactionError ? (
                      loading ? (
                        <button>
                          <img src={loadingImage}></img>
                        </button>
                      ) : depositConfirmed ? (
                        <button>
                          <img id="confirmed-image" src={confirmedImage}></img>
                        </button>
                      ) : (
                        <button onClick={deposit}>Deposit</button>
                      )
                    ) : (
                      <button onClick={deposit}>Deposit</button>
                    )}
                  </div>
                </div>
              ) : accountItem == 2 ? (
                <div className="withdraw-item">
                  <div className="current-balance">
                    <p>Credits:</p>
                    <div>
                      <div className="solana-image"></div>
                      <p>{(credits / LAMPORTS_PER_SOL).toFixed(2)} </p>
                    </div>
                  </div>
                  <div className="input-container">
                    <input
                      onChange={setPendingWithdraw}
                      defaultValue="0"
                    ></input>
                    {loading ? (
                      <button>
                        <img src={loadingImage}></img>
                      </button>
                    ) : withdrawConfirmed ? (
                      <button>
                        <img id="confirmed-image" src={confirmedImage}></img>
                      </button>
                    ) : (
                      <button onClick={withdraw}>Withdraw</button>
                    )}
                  </div>
                </div>
              ) : (
                <table className="mb-1">
                  <tr>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Time</th>
                  </tr>
                  {history?.length &&
                    history.map((h) => {
                      return (
                        <tr>
                          <td>{capitalize(h.type)}</td>
                          <td>{(h.amount / LAMPORTS_PER_SOL).toFixed(2)}</td>
                          <td>{getFormattedDate(Date.parse(h.createdAt))}</td>
                        </tr>
                      );
                    })}
                </table>
              )}
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div id="wallet">
            <div className="d-flex align-items-center gap-2">
              <button
                className="wallet-adapter-button-trigger text-white py-2 px-2 h-12"
                onClick={handleSignUp}
              ><img alt="signup" src={profileImage} width={28} /></button>

              <Wallet setWalletContext={setWalletContext} />
            </div>
          </div>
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
