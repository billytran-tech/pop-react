import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LAMPORTS_PER_SOL, PublicKey, Transaction, SystemProgram, Connection } from "@solana/web3.js";
import { capitalize } from "lodash";
import loadingImage from "../assets/img/loading_wheel.gif";
import confirmedImage from "../assets/img/black_check.webp";
import hamburger from "../assets/img/hamburger.webp";
import profileImage from "../assets/img/profile.svg";
import speakerImage from "../assets/img/speaker.svg";
import creditService from "../services/credit.service";
import Wallet from "./Wallet";
import Menulist from "./Menulist";
import Profile from "./Profile";
import AudioSettings from "./AudioSettings";
import { setCredits } from "../store/slices/accountSlice";
import { depositAudio } from "../data/audios";
import "../assets/styles/navbar.css";

const appWallet = new PublicKey(process.env.REACT_APP_DEPOSIT_WALLET);

const getFormattedDate = parsedDate => {
    console.log("Parse date", parsedDate);
    const date = new Date(parsedDate);

    return `${(date.getMonth() + 1).toString().padStart(2, "0")}/${date.getFullYear().toString()}`;
};

export default function Navbar() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const wallet = useSelector(state => state.account.wallet);
    const credits = useSelector(state => state.account.credits);
    const loggedIn = useSelector(state => state.account.loggedIn);

    const [menuShown, setMenuShown] = useState(false);
    const [profileShown, setProfileShown] = useState(false);
    const [audioSettingsShown, setAudioSettingsShown] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [accountItem, setAccountItem] = useState(1);
    const [loading, setLoading] = useState(false);
    const [depositConfirmed, setDepositConfirmed] = useState(false);
    const [withdrawConfirmed, setWithdrawConfirmed] = useState(false);
    const [transactionError, setTransactionError] = useState(false);
    const [walletSolBalance, setWalletSolBalance] = useState(0);
    const [withdrawAmount, setWithdrawAmount] = useState();
    const [depositAmount, setDepositAmount] = useState(0);
    const [depositErr, setDepositErr] = useState();
    const [history, setHistory] = useState([]);

    const endpoint = process.env.REACT_APP_ENDPOINT;
    const conn = new Connection(endpoint);

    const accountRef = useRef();

    const getWalletBalance = () => {
        if (!loggedIn) return;
        conn.getBalance(wallet.publicKey).then(bal => {
            setWalletSolBalance(bal);
        });
    };

    const setPendingWithdraw = event => {
        setWithdrawAmount(event.target.value);
    };

    const setPendingDeposit = event => {
        setDepositAmount(event.target.value);
    };

    // Buttons
    const deposit = async () => {
        if (!depositAmount || Number(depositAmount) < 0) return;

        const depositAudioPromise = depositAudio.play();
        if (depositAudioPromise) {
            depositAudioPromise.catch(e => {}).then(() => {});
        }

        setLoading(true);
        setTransactionError(false);
        setDepositConfirmed(false);

        try {
            const rBlockhashResp = await conn.getLatestBlockhash();

            if (!rBlockhashResp) {
                setTransactionError(true);
                setTimeout(() => {
                    setTransactionError(false);
                    setLoading(false);
                }, 2000);
            }

            const depositTx = new Transaction();
            const depositIx = SystemProgram.transfer({
                fromPubkey: wallet.publicKey,
                toPubkey: appWallet,
                lamports: Number(depositAmount) * LAMPORTS_PER_SOL,
            });
            depositTx.add(depositIx);
            depositTx.feePayer = wallet.publicKey;
            depositTx.recentBlockhash = rBlockhashResp.blockhash;

            const result = await wallet.signTransaction(depositTx);

            if (!result) {
                setTransactionError(true);
                setTimeout(() => {
                    setTransactionError(false);
                    setLoading(false);
                }, 2000);
                return;
            }

            creditService
                .deposit(depositAmount, result.serialize().toString("base64"))
                .then(resp => {
                    dispatch(setCredits(resp.data.balance));
                    setDepositConfirmed(true);
                    setTimeout(() => {
                        setDepositConfirmed(false);
                    }, 2000);
                })
                .catch(err => {
                    console.log("==> Deposit Error:", err);
                    setDepositErr(err);
                    setTransactionError(true);
                    setTimeout(() => {
                        setTransactionError(false);
                    }, 2000);
                })
                .finally(() => {
                    setLoading(false);
                });
        } catch (ex) {
            console.log("deposit ex", ex);
            setLoading(false);
        }
    };

    const withdraw = async () => {
        if (!withdrawAmount || Number(withdrawAmount) < 0) return;

        setLoading(true);
        setTransactionError(false);
        setWithdrawConfirmed(false);

        creditService
            .withdraw(withdrawAmount)
            .then(resp => {
                dispatch(setCredits(resp.data.remainingBalance));
                setWithdrawConfirmed(true);
                setTimeout(() => {
                    setWithdrawConfirmed(false);
                }, 2000);
            })
            .catch(err => {
                console.log("==> Withdraw Error:", err);
                setTransactionError(true);
                setTimeout(() => {
                    setTransactionError(false);
                }, 2000);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        let handler = e => {
            if (!accountRef.current.contains(e.target)) {
                setAccountOpen(false);
            }
        };

        document.addEventListener("mousedown", handler);

        if (!walletSolBalance) {
            getWalletBalance();
        }

        if (loggedIn && accountOpen) {
            creditService.getCreditsHistory(wallet.publicKey.toBase58()).then(historyResp => {
                setHistory(historyResp.data.history);
            });
        }

        return () => {
            document.removeEventListener("mousedown", handler);
        };
    }, [wallet?.connected, loggedIn, accountOpen]);

    return (
        <>
            <Menulist
                show={menuShown}
                onHide={() => {
                    setMenuShown(false);
                }}
            />

            <Profile
                show={profileShown}
                onHide={() => {
                    setProfileShown(false);
                }}
            />

            <AudioSettings
                show={audioSettingsShown}
                onHide={() => {
                    setAudioSettingsShown(false);
                }}
            ></AudioSettings>

            <div className="navbar d-flex flex-column">
                <header className="navbar-header">
                    <div className="wrapper">
                        <div className="menu-container">
                            <img
                                src={hamburger}
                                alt="arrow"
                                className="menu-toggle"
                                onClick={() => {
                                    setMenuShown(true);
                                }}
                            />
                        </div>
                    </div>
                    <div
                        className="logo-div"
                        onClick={() => {
                            navigate("/");
                        }}
                    >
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
                                <p>{credits / LAMPORTS_PER_SOL}</p>
                            </div>
                        </div>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <div id="wallet">
                            <div className="d-flex align-items-center gap-2">
                                <button className="wallet-adapter-button-trigger text-white py-2 px-2 h-12" onClick={() => setAudioSettingsShown(true)}>
                                    <img alt="speaker" src={speakerImage} width={28} />
                                </button>

                                <button className="wallet-adapter-button-trigger text-white py-2 px-2 h-12" onClick={() => setProfileShown(true)}>
                                    <img alt="signup" src={profileImage} width={28} />
                                </button>

                                <Wallet />
                            </div>
                        </div>
                    </div>
                </header>
            </div>

            <div className={`account-interface ${accountOpen ? "active" : "inactive"}`}>
                <div className="overlay"></div>
                <div className="account-interface-content" ref={accountRef}>
                    <ul className="account-item-tabs">
                        <li
                            className={accountItem === 1 ? `tab-active one` : `tab one`}
                            onClick={() => {
                                setAccountItem(1);
                            }}
                        >
                            <p>Deposit</p>
                        </li>
                        <li
                            className={accountItem === 2 ? `tab-active two` : `tab two`}
                            onClick={() => {
                                setAccountItem(2);
                            }}
                        >
                            <p>Withdraw</p>
                        </li>
                        <li
                            className={accountItem === 3 ? `tab-active three` : `tab three`}
                            onClick={() => {
                                setAccountItem(3);
                            }}
                        >
                            <p>History</p>
                        </li>
                    </ul>

                    <div className="account-item">
                        {accountItem === 1 ? (
                            <div className="deposit-item">
                                <div className="current-balance">
                                    <p>Sol Balance:</p>
                                    <div>
                                        <div className="solana-image"></div>
                                        <p>{Math.floor(1000 * (walletSolBalance / LAMPORTS_PER_SOL)) / 1000}</p>
                                    </div>
                                </div>
                                <div className="input-container">
                                    <input onChange={setPendingDeposit} defaultValue="0"></input>
                                    {loading ? (
                                        <button>
                                            <img src={loadingImage} alt="loading"></img>
                                        </button>
                                    ) : depositConfirmed ? (
                                        <button>
                                            <img id="confirmed-image" src={confirmedImage} alt="confirmed"></img>
                                        </button>
                                    ) : (
                                        <button onClick={deposit}>Deposit</button>
                                    )}
                                </div>
                                {transactionError && depositErr ? (
                                    <div className="d-flex m-auto msg-error">{depositErr}</div>
                                ) : (
                                    transactionError && <div className="d-flex m-auto msg-error">Error while depositing</div>
                                )}
                            </div>
                        ) : accountItem === 2 ? (
                            <div className="withdraw-item">
                                <div className="current-balance">
                                    <p>Credits:</p>
                                    <div>
                                        <div className="solana-image"></div>
                                        <p>{credits / LAMPORTS_PER_SOL} </p>
                                    </div>
                                </div>
                                <div className="input-container">
                                    <input onChange={setPendingWithdraw} defaultValue="0"></input>
                                    {loading ? (
                                        <button>
                                            <img src={loadingImage} alt="loading"></img>
                                        </button>
                                    ) : withdrawConfirmed ? (
                                        <button>
                                            <img id="confirmed-image" src={confirmedImage} alt="confirmed"></img>
                                        </button>
                                    ) : (
                                        <button onClick={withdraw}>Withdraw</button>
                                    )}
                                </div>
                                {transactionError && <div className="d-flex m-auto msg-error">Error while withdrawing</div>}
                            </div>
                        ) : (
                            <table className="mb-1">
                                <thead>
                                    <tr>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(!history || history.length === 0) && (
                                        <tr>
                                            <td colSpan={3}>No history exist</td>
                                        </tr>
                                    )}
                                    {history &&
                                        history.length > 0 &&
                                        history.map(h => {
                                            return (
                                                <tr>
                                                    <td>{capitalize(h.type)}</td>
                                                    <td>{(h.amount / LAMPORTS_PER_SOL).toFixed(2)}</td>
                                                    <td>{getFormattedDate(Date.parse(h.createdAt))}</td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
