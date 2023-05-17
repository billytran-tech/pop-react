import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Modal } from "react-bootstrap";
import Pagination from "@mui/material/Pagination";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { DEFAULT_USER_COUNT_PER_PAGE } from "../../data/constants";
import useBreakpoint from "../../hooks/useBreakpoint";
import { getAllGamePlayers, getAllUsers, parseGamePlayer, parseUser } from "../../integration/pop-integration";
import "./leaderboard.css";

export default function Leaderboard(props) {
    const breakpoint = useBreakpoint();

    const wallet = useSelector(state => state.account.wallet);
    const program = useSelector(state => state.account.program);
    const config = useSelector(state => state.account.config);

    const [players, setPlayers] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [tableData, setTableData] = useState([]);
    const [pageCount, setPageCount] = useState(1);
    const [page, setPage] = useState(0);
    const [board, setBoard] = useState(0);
    const [period, setPeriod] = useState("24h");

    useEffect(() => {
        if (!props.show || !program || !config) return;
        getAllGamePlayers(program).then(async res => {
            const users = await getAllUsers(program);
            setAllUsers(users.map(u => parseUser(u.account)));
            const gamePlayers = res.map(r => parseGamePlayer(r.account));
            const playersData = gamePlayers.reduce((accumulatedData, currentItem) => {
                const existPlayerIndex = accumulatedData.findIndex(item => item.wallet == currentItem.authority);
                if (existPlayerIndex == -1) {
                    const user = users.find(u => u.account.authority.toBase58() === currentItem.authority);
                    const userName = user ? user.account.name : "";
                    accumulatedData.push({
                        name: userName,
                        wallet: currentItem.authority,
                        games: [
                            {
                                solWon: currentItem.profit,
                                balloonsPurchased: currentItem.balloonsCount,
                                gameWon: currentItem.balloonsRemain > 0 ? 1 : 0,
                                solWagered: config.rooms[currentItem.roomid].balloonPrice * currentItem.balloonsCount,
                                createdAt: currentItem.createdAt,
                            },
                        ],
                    });
                } else {
                    accumulatedData[existPlayerIndex].games.push({
                        solWon: currentItem.profit,
                        balloonsPurchased: currentItem.balloonsCount,
                        gameWon: currentItem.balloonsRemain > 0 ? 1 : 0,
                        solWagered: config.rooms[currentItem.roomid].balloonPrice * currentItem.balloonsCount,
                        createdAt: currentItem.createdAt,
                    });
                }
                return accumulatedData;
            }, []);
            setPlayers(playersData);
        });
    }, [props.show]);

    useEffect(() => {
        if (!players.length) return;
        const tableDataTemp = [];
        const now = new Date();
        console.log(allUsers);
        if (period == "all") {
            allUsers.map(u => {
                let amount = 0;

                if (board == 0) amount = u.solWon / LAMPORTS_PER_SOL;
                else if (board == 1) amount = u.balloonsBought;
                else if (board == 2) amount = u.wonGames;
                else if (board == 3) amount = u.solWagered / LAMPORTS_PER_SOL;
                tableDataTemp.push({ name: u.name, amount: amount, wallet: u.authority });
            });
            setPageCount(Math.ceil(allUsers.length / DEFAULT_USER_COUNT_PER_PAGE));
        } else {
            players.map(p => {
                const amount = p.games.reduce((sum, currentItem) => {
                    let amount = 0;
                    if (
                        (period == "24h" && now.getTime() - currentItem.createdAt.getTime() < 86400000) ||
                        (period == "7d" && now.getTime() - currentItem.createdAt.getTime() < 604800000)
                    ) {
                        if (board == 0) amount = currentItem.solWon;
                        else if (board == 1) amount = currentItem.balloonsPurchased;
                        else if (board == 2) amount = currentItem.gameWon;
                        else if (board == 3) amount = currentItem.solWagered;
                    }
                    return sum + amount;
                }, 0);
                tableDataTemp.push({ name: p.name, amount: amount, wallet: p.wallet });
            });
            setPageCount(Math.ceil(players.length / DEFAULT_USER_COUNT_PER_PAGE));
        }
        tableDataTemp.sort((a, b) => {
            if (a.amount < b.amount) return 1;
            else if (a.amount > b.amount) return -1;
            else return 0;
        });
        console.log("tableDataTemp", tableDataTemp);
        setTableData(tableDataTemp.slice(page * DEFAULT_USER_COUNT_PER_PAGE, (page + 1) * DEFAULT_USER_COUNT_PER_PAGE));
    }, [players, page, board, period]);

    const selectPage = (event, value) => {
        setPage(value - 1);
    };

    return (
        <Modal {...props} aria-labelledby="contained-modal-title-vcenter" centered>
            <div className="leaderboard-container">
                <ul className="tab-group">
                    {["SOL Won", "Balloons Purchased", "Game Won", "SOL Wagered"].map((text, index) => {
                        return (
                            <li key={`board-${index}`} className={`leaderboard-tab ${board === index ? "active" : ""}`} onClick={() => setBoard(index)}>
                                {text}
                            </li>
                        );
                    })}
                </ul>

                <ul className="tab-group">
                    {["24h", "7d", "all"].map(item => {
                        return (
                            <li key={`period-${item}`} className={`period-tab ${period === item ? "active" : ""}`} onClick={() => setPeriod(item)}>
                                {item}
                            </li>
                        );
                    })}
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
                            {tableData.length === 0 && (
                                <tr className="text-center">
                                    <td colSpan="3">No player exist</td>
                                </tr>
                            )}
                            {tableData.length > 0 &&
                                tableData.map(player => {
                                    return (
                                        <tr key={player.wallet} className={`${wallet && wallet.publicKey && wallet.publicKey.toString() === player.wallet ? "player-active" : ""}`}>
                                            <td>{player.name}</td>
                                            <td>{player.amount.toFixed(3)}</td>
                                            <td>
                                                {player.wallet.slice(0, 4)}...{player.wallet.slice(-4)}
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>

                    <div className="mt-3">
                        <Pagination count={pageCount} page={page + 1} onChange={selectPage} size={`${breakpoint === "xs" ? "small" : ""}`} showFirstButton showLastButton />
                    </div>
                </div>
            </div>

            <span className="position-absolute end-0 p-2" onClick={props.onHide} style={{ cursor: "pointer" }}>
                <svg width={20} height={20} viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12.5001 37.5C11.733 36.7329 11.733 35.4893 12.5001 34.7222L34.7223 12.5C35.4894 11.7329 36.733 11.7329 37.5001 12.5C38.2672 13.267 38.2672 14.5107 37.5001 15.2778L15.2779 37.5C14.5108 38.267 13.2672 38.267 12.5001 37.5Z"
                        fill="white"
                    />
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12.5001 12.5C13.2672 11.733 14.5108 11.733 15.2779 12.5L37.5001 34.7222C38.2672 35.4893 38.2672 36.733 37.5001 37.5C36.733 38.2671 35.4894 38.2671 34.7223 37.5L12.5001 15.2778C11.733 14.5107 11.733 13.2671 12.5001 12.5Z"
                        fill="white"
                    />
                </svg>
            </span>
        </Modal>
    );
}
