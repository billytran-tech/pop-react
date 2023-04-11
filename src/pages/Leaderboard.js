import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import Pagination from "@mui/material/Pagination";
import MainLayout from "../layouts/MainLayout";
import userService from "../services/user.service";
import { trim } from "../utils/trim";
import { setPopRoomKey } from "../store/slices/appSlice";
import "../App.css";
import "../assets/styles/leaderboard.css";

const getCleanValue = val => {
    return val ? val : 0;
};

export default function Leaderboard() {
    const dispatch = useDispatch();

    const wallet = useSelector(state => state.account.wallet);

    const [board, setBoard] = useState(0);
    const [players, setPlayers] = useState([]);
    const [pageCount, setPageCount] = useState(1);
    const [page, setPage] = useState(1);

    useEffect(() => {
        dispatch(setPopRoomKey(""));

        userService
            .getAllUsers()
            .then(res => {
                setPageCount(Math.ceil(res.data.length / 10));
                setPlayers(
                    res.data.sort((a, b) => {
                        return getCleanValue(b.solWon) - getCleanValue(a.solWon);
                    }),
                );
            })
            .catch(err => {});
    }, []);

    const handleSelect = item => {
        setBoard(item);

        if (item === 0) {
            setPlayers(
                players.sort((a, b) => {
                    return getCleanValue(b.solWon) - getCleanValue(a.solWon);
                }),
            );
        } else if (item === 1) {
            setPlayers(
                players.sort((a, b) => {
                    return getCleanValue(b.balloonPurchased) - getCleanValue(a.balloonPurchased);
                }),
            );
        } else if (item === 2) {
            setPlayers(
                players.sort((a, b) => {
                    return getCleanValue(b.gameWon) - getCleanValue(a.gameWon);
                }),
            );
        }
    };

    const handleChange = (event, value) => {
        setPage(value);
    };

    return (
        <MainLayout>
            <div className="leaderboard-container">
                <ul className="leaderboard-tabs">
                    <li className={`leaderboard-tab ${board === 0 ? "leaderboard-tab-active" : ""}`} onClick={() => handleSelect(0)}>
                        SOL Won
                    </li>
                    <li className={`leaderboard-tab ${board === 1 ? "leaderboard-tab-active" : ""}`} onClick={() => handleSelect(1)}>
                        Balloons Purchased
                    </li>
                    <li className={`leaderboard-tab ${board === 2 ? "leaderboard-tab-active" : ""}`} onClick={() => handleSelect(2)}>
                        Game Won
                    </li>
                </ul>

                <div className="leaderboard-pane">
                    <table className="w-100">
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Amount</th>
                                <th>Wallet</th>
                            </tr>
                        </thead>
                        <tbody>
                            {players.length === 0 && (
                                <tr className="text-center">
                                    <td colSpan="3">No player exist</td>
                                </tr>
                            )}
                            {players.length > 0 &&
                                players.slice(10 * (page - 1), page < pageCount ? 10 * page : players.length).map(player => {
                                    return (
                                        <tr key={player.name} className={`${wallet && wallet.publicKey.toString() === player.wallet ? 'player-active':''}`}>
                                            <td>{player.name}</td>
                                            <td>
                                                {new Intl.NumberFormat("en-US").format(
                                                    trim(
                                                        board === 0
                                                            ? getCleanValue(player.solWon) / Math.pow(10, 9)
                                                            : board === 1
                                                            ? getCleanValue(player.balloonPurchased)
                                                            : getCleanValue(player.gameWon),
                                                        2,
                                                    ),
                                                )}
                                            </td>
                                            <td>
                                                {player.wallet.slice(0, 4)}...{player.wallet.slice(0, 4)}
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>

                    <div className="mt-3">
                        <Pagination count={pageCount} page={page} onChange={handleChange} size="large" showFirstButton showLastButton />
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
