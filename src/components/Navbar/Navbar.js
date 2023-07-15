import { useState, useEffect, useRef, useContext } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LAMPORTS_PER_SOL, Transaction, SystemProgram } from "@solana/web3.js";
import { capitalize } from "lodash";
import { AudioSettings, Leaderboard, MenuList, Profile, ProgressButton, Wallet } from "../../components";
import { setUser } from "../../store/slices/accountSlice";
import { depositAudio } from "../../data/audios";
import { getFormattedDate } from "../../utils/trim";
import { conn, MIN_WITHDRAWAL_AMOUNT } from "../../data/constants";
import { findTokenAddress } from "../../utils/Solana.js";
import hamburger from "../../assets/img/hamburger.png";
import profileImage from "../../assets/img/profile.svg";
import speakerImage from "../../assets/img/speaker.svg";
import popLogo from "../../assets/img/pop_logo.png";
import coins from "../../assets/img/coins.png";
import "./navbar.css";
import fundService from "../../services/fund.service";
import { deposit, promoDeposit, getUserByAuthority, getUserPaymentHistory, parseUser, signAndSendTransaction, withdraw } from "../../integration/pop-integration";
import * as anchor from "@coral-xyz/anchor";
import { ThemeContext } from "../contexts/ThemeContext";
import { PublicKey } from "@solana/web3.js";

export default function Navbar() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const wallet = useSelector(state => state.account.wallet);
    const program = useSelector(state => state.account.program);
    const user = useSelector(state => state.account.user);
    const loggedIn = useSelector(state => state.account.loggedIn);
    const providerWallet = new anchor.web3.PublicKey(process.env.REACT_APP_POP_PROVIDER);
    const [popBalance, setPopBalance] = useState(0);
    const [modalShown, setModalShown] = useState("");
    const [accountOpen, setAccountOpen] = useState(false);
    const [accountItem, setAccountItem] = useState(1);
    const [depositChoice, setDepositChoice] = useState("sol");
    const [loading, setLoading] = useState(false);
    const [depositConfirmed, setDepositConfirmed] = useState(false);
    const [withdrawConfirmed, setWithdrawConfirmed] = useState(false);
    const [walletSolBalance, setWalletSolBalance] = useState(0);
    const [withdrawAmount, setWithdrawAmount] = useState(0);
    const [depositAmount, setDepositAmount] = useState(0);
    const [history, setHistory] = useState([]);
    const [depositErr, setDepositErr] = useState("");
    const [withdrawErr, setWithdrawErr] = useState("");

    const POP_TOKEN_ADDRESS = new PublicKey("HeQ6m4Ew5RzroTE9M96uSnbS2an22WyiyPQNkYiEzR7f");

    const { theme, toggleTheme } = useContext(ThemeContext);

    const accountRef = useRef();

    const getWalletBalance = async () => {
        if (!loggedIn) return;
        conn.getBalance(wallet.publicKey).then(bal => {
            setWalletSolBalance(bal);
        });
        const popBalance = await findTokenAddress(wallet.publicKey, POP_TOKEN_ADDRESS)
            .then(popTokenWallet => conn.getTokenAccountBalance(popTokenWallet))
            .catch(error => {
                console.log("POP token account does not exist.");
                return { value: { amount: 0, decimals: 0 } };
            });
        const pop = (popBalance.value.amount / 10 ** popBalance.value.decimals).toFixed(2);
        setPopBalance(pop);
    };

    const setPendingDeposit = event => {
        if (!event.target.value) {
            setDepositAmount(0);
        }
        setDepositAmount(event.target.validity.valid ? event.target.value : depositAmount);
    };

    const setPendingWithdraw = event => {
        if (!event.target.value) {
            setWithdrawAmount(0);
        }
        setWithdrawAmount(event.target.validity.valid ? event.target.value : withdrawAmount);
    };

    const setMax = () => {
        if (accountItem === 1) {
            setDepositAmount(depositChoice === "sol" ? walletSolBalance / LAMPORTS_PER_SOL : popBalance);
        } else if (accountItem === 2) {
            setWithdrawAmount(user.balance / LAMPORTS_PER_SOL);
        }
    };

    const handleDeposit = async () => {
        if (!depositAmount || Number(depositAmount) < 0) return;
        if (!program || user.authority === "") return;
        const depositAudioPromise = depositAudio.play();
        if (depositAudioPromise) {
            depositAudioPromise.catch(e => {}).then(() => {});
        }

        setLoading(true);
        setDepositErr("");
        setDepositConfirmed(false);

        const depositRes = await deposit(user.name, new anchor.BN(depositAmount * anchor.web3.LAMPORTS_PER_SOL), wallet.publicKey, providerWallet, program);
        if (depositRes.data && depositRes.success) {
            const tx = depositRes.data;
            tx.feePayer = wallet.publicKey;
            tx.recentBlockhash = (await program.provider.connection.getLatestBlockhash()).blockhash;
            const txData = await wallet.signTransaction(tx);

            const serializedTx = txData.serialize({
                requireAllSignatures: false,
            });
            const base64 = serializedTx.toString("base64");
            fundService
                .addFund(base64)
                .then(async res => {
                    // console.log(res);
                    setTimeout(async () => {
                        const updatedUser = await getUserByAuthority(wallet.publicKey, program);
                        dispatch(setUser(parseUser(updatedUser)));
                    }, 2000);
                })
                .catch(e => {
                    console.log(e);
                    setDepositErr("Deposit error.");
                });

            setTimeout(() => {
                setLoading(false);
                setDepositConfirmed(true);
            }, 20000);

            setTimeout(() => {
                setDepositConfirmed(false);
            }, 23000);
        } else {
            setDepositErr(depositRes.msg);
            setLoading(false);
        }
    };

    const handlePromoDeposit = async () => {
        if (!depositAmount || Number(depositAmount) < 0) return;
        if (!program || user.authority === "") return;
        const depositAudioPromise = depositAudio.play();
        if (depositAudioPromise) {
            depositAudioPromise.catch(e => {}).then(() => {});
        }

        setLoading(true);
        setDepositErr("");
        setDepositConfirmed(false);

        const promoDepositRes = await promoDeposit(user.name, new anchor.BN(depositAmount * anchor.web3.LAMPORTS_PER_SOL), wallet.publicKey, providerWallet, program);
        if (promoDepositRes.data && promoDepositRes.success) {
            console.log("success");
            const tx = promoDepositRes.data;
            tx.feePayer = wallet.publicKey;
            tx.recentBlockhash = (await program.provider.connection.getLatestBlockhash()).blockhash;
            const txData = await wallet.signTransaction(tx);

            const serializedTx = txData.serialize({
                requireAllSignatures: false,
            });
            const base64 = serializedTx.toString("base64");
            fundService
                .addFund(base64)
                .then(async res => {
                    // console.log(res);
                    setTimeout(async () => {
                        const updatedUser = await getUserByAuthority(wallet.publicKey, program);
                        dispatch(setUser(parseUser(updatedUser)));
                    }, 2000);
                })
                .catch(e => {
                    console.log(e);
                    setDepositErr("Deposit error.");
                });

            setTimeout(() => {
                setLoading(false);
                setDepositConfirmed(true);
            }, 20000);

            setTimeout(() => {
                setDepositConfirmed(false);
            }, 23000);
        } else {
            setDepositErr(promoDepositRes.msg);
            setLoading(false);
        }
    };

    const handleWithdraw = async () => {
        if (!withdrawAmount || Number(withdrawAmount) < 0) return;
        if (Number(withdrawAmount) < MIN_WITHDRAWAL_AMOUNT) {
            setWithdrawErr("Withdrawal amount must be greater than 0.1 SOL");
            setTimeout(() => {
                setWithdrawErr("");
            }, 2000);
            return;
        }
        if (!program || user.authority === "") return;

        setLoading(true);
        setWithdrawErr("");
        setWithdrawConfirmed(false);

        const withdrawRes = await withdraw(user.name, new anchor.BN(withdrawAmount * anchor.web3.LAMPORTS_PER_SOL), wallet.publicKey, providerWallet, program);
        if (withdrawRes.data && withdrawRes.success) {
            const tx = withdrawRes.data;
            tx.feePayer = wallet.publicKey;
            tx.recentBlockhash = (await program.provider.connection.getLatestBlockhash()).blockhash;
            const txData = await wallet.signTransaction(tx);

            const serializedTx = txData.serialize({
                requireAllSignatures: false,
            });
            const base64 = serializedTx.toString("base64");
            fundService
                .addFund(base64)
                .then(async res => {
                    // console.log(res);
                    setWithdrawConfirmed(true);
                    setTimeout(async () => {
                        const updatedUser = await getUserByAuthority(wallet.publicKey, program);
                        dispatch(setUser(parseUser(updatedUser)));
                        setLoading(false);
                    }, 2000);
                })
                .catch(e => {
                    console.log(e);
                    setLoading(false);
                    setWithdrawErr("Withdrawal error.");
                });

            setTimeout(() => {
                setWithdrawConfirmed(false);
            }, 10000);
        } else {
            setWithdrawErr(withdrawRes.msg);
            setLoading(false);
        }
    };

    useEffect(() => {
        // let handler = e => {
        //     if (!accountRef.current || !accountRef.current.contains(e.target)) {
        //         setAccountOpen(false);
        //     }
        // };

        // document.addEventListener("mousedown", handler);

        if (!walletSolBalance) {
            getWalletBalance();
        }

        if (loggedIn && accountOpen && wallet.publicKey && program) {
            fundService.getFunds().then(res => {
                setHistory(res.data.data);
            });
        }
        // return () => {
        //     document.removeEventListener("mousedown", handler);
        // };
    }, [wallet?.connected, loggedIn, accountOpen]);

    return (
        <>
            <MenuList
                show={modalShown === "MenuList"}
                onHide={() => {
                    setModalShown("");
                }}
                setModalShown={setModalShown}
            />

            <Leaderboard
                show={modalShown === "Leaderboard"}
                onHide={() => {
                    setModalShown("");
                }}
            />

            <AudioSettings
                show={modalShown === "AudioSettings"}
                onHide={() => {
                    setModalShown("");
                }}
            />

            <Profile
                show={modalShown === "Profile"}
                onHide={() => {
                    setModalShown("");
                }}
            />

            <header className="navbar">
                <div className="left-navbar">
                    <img
                        src={hamburger}
                        alt="arrow"
                        className={`menu-toggle ${theme}`}
                        onClick={() => {
                            setModalShown("MenuList");
                        }}
                    />
                    {/* <div
                        className="logo-div"
                        onClick={() => {
                            navigate("/");
                        }}
                    ></div> */}
                </div>

                <div className="logo-center">
                    <img alt="logo" src={popLogo} className="popLogoCenter" />
                </div>

                {/* <div className="credit-container">
                    <button
                        className="wallet-button"
                        onClick={() => {
                            if (!accountOpen) {
                                getWalletBalance();
                            }
                            setAccountOpen(!accountOpen);
                        }}
                    >
                        Wallet
                    </button>
                    <div className="balance-container">
                        <div className="balance">
                            <div className="solana-image"></div>
                            <p>{(user.balance / LAMPORTS_PER_SOL).toFixed(3)}</p>
                        </div>
                    </div>
                    <div className="logo-center">
                        <img alt="logo" src={popLogo} width={251} />
                    </div>
                </div> */}

                <div className="right-navbar">
                    <button className={`theme ${theme}`} onClick={toggleTheme}>
                        {"⬤"}
                    </button>

                    <button className="speaker" onClick={() => setModalShown("AudioSettings")}>
                        <img alt="speaker" src={speakerImage} width={28} />
                    </button>

                    <button className="profile" onClick={() => setModalShown("Profile")}>
                        <img alt="signup" src={profileImage} width={28} />
                    </button>

                    <button
                        className="deposit"
                        onClick={() => {
                            if (!accountOpen) {
                                getWalletBalance();
                            }
                            setAccountOpen(!accountOpen);
                        }}
                    >
                        <div className="balance-container">
                            <span className="balance">{((user.balance + user.promoBalance) / LAMPORTS_PER_SOL).toFixed(2)}</span>
                            <img src={coins} alt="icon" style={{ width: "29px", height: "29px" }} />
                        </div>
                    </button>

                    <Wallet />
                </div>
            </header>

            <div className={`account-interface ${accountOpen ? "active" : "inactive"}`}>
                <div className="overlay"></div>
                <div className="account-interface-content" ref={accountRef}>
                    <button
                        className="close-button-wallet"
                        onClick={() => {
                            setAccountOpen(!accountOpen);
                        }}
                    >
                        <div className="inside-close-button-wallet">X</div>
                    </button>
                    <div className="account-content">
                        <h2 className="wallet-header">WALLET</h2>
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
                                    <div style={{ display: "flex" }}>
                                        <div className={`current-balance real ${depositChoice === "sol" ? "selected" : ""}`} onClick={() => setDepositChoice("sol")}>
                                            <p>Sol Balance:</p>
                                            <div>
                                                <p>{Math.floor(1000 * (walletSolBalance / LAMPORTS_PER_SOL)) / 1000}</p>
                                            </div>
                                        </div>
                                        {popBalance != 0 ? (
                                            <>
                                                <div className="current-balance">|</div>
                                                <div className={`current-balance real ${depositChoice === "pop" ? "selected" : ""}`} onClick={() => setDepositChoice("pop")}>
                                                    <p>$POP Balance:</p>
                                                    <div>
                                                        <p>{popBalance}</p>
                                                    </div>
                                                </div>
                                            </>
                                        ) : null}
                                    </div>

                                    <div className="input-container">
                                        <input type="text" pattern="[0-9.]*" onChange={setPendingDeposit} value={depositAmount} />
                                        <button className="right-button text-uppercase" onClick={setMax}>
                                            MAX
                                        </button>
                                        <ProgressButton
                                            caption="deposit"
                                            loading={loading}
                                            confirmed={depositConfirmed}
                                            handleClick={depositChoice === "sol" ? handleDeposit : handlePromoDeposit}
                                        />
                                    </div>
                                    {depositErr && <div className="d-flex m-auto msg-error">{depositErr}</div>}
                                </div>
                            ) : accountItem === 2 ? (
                                <div className="withdraw-item">
                                    <div className="current-balance">
                                        <p>Credits:</p>
                                        <div>
                                            <p>
                                                {user.balance / LAMPORTS_PER_SOL} {} {user.promoBalance != 0 ? <>({user.promoBalance / LAMPORTS_PER_SOL} Promo)</> : null}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="input-container">
                                        <input type="text" pattern="[0-9.]*" onChange={setPendingWithdraw} value={withdrawAmount} />
                                        <button className="right-button text-uppercase" onClick={setMax}>
                                            MAX
                                        </button>
                                        <ProgressButton caption="withdraw" loading={loading} confirmed={withdrawConfirmed} handleClick={handleWithdraw} />
                                    </div>
                                    {withdrawErr && <div className="d-flex m-auto msg-error">{withdrawErr}</div>}
                                </div>
                            ) : (
                                <table>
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
                                            history.map((h, i) => {
                                                return (
                                                    <tr key={`history-${i}`}>
                                                        <td>{capitalize(h.type)}</td>
                                                        <td>
                                                            <>
                                                                {(h.amount / LAMPORTS_PER_SOL).toFixed(2)}
                                                                <img src={coins} alt="icon" style={{ width: "29px", height: "29px" }} />
                                                            </>
                                                        </td>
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
            </div>
        </>
    );
}
