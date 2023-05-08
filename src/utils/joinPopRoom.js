import {
    setPopRoomClient,
    setBalloonPrice,
    setGameState,
    setBettingEndsAt,
    setGameStarted,
    setPlayers,
    updatePlayer,
    removePlayer,
    setBalloons,
    updateBalloon,
    removeBalloon,
    clearBalloons,
    setDarts,
    updateDart,
    removeDart,
    clearDarts,
    setBallista,
    setWinningPlayer,
    setWinningName,
    setWinningWallet,
} from "../store/slices/appSlice";
import { setSessionId, setCredits } from "../store/slices/accountSlice";
import store from "../store/store";
// import creditService from "../services/credit.service";
// import userService from "../services/user.service.js";
import { CANVAS_SIDE, translateBalloonState, gameClient } from "../data/constants";
import { poppingAudio, firingAudio, winningAudio } from "../data/audios.js";
import { ROOM_FULL_FILLED_ERROR } from "../data/errors";
import Balloon from "./Balloon";
import Dart from "./Dart";
import { getUserByAuthority, initPopProgram } from "../integration/pop-integration";
import * as anchor from '@coral-xyz/anchor'

const endpoint = process.env.REACT_APP_ENDPOINT;
const connection = new anchor.web3.Connection(endpoint, { commitment: 'confirmed' });
const programId = new anchor.web3.PublicKey(process.env.REACT_APP_POP_PROGRAM);
const wallet = store.getState().account.wallet;
const popProgram = initPopProgram(connection, wallet, programId);

const refreshWinnerBalance = (winnerPubkey, dispatch) => {
    if (winnerPubkey !== store.getState().account.wallet?.publicKey?.toBase58()) {
        return;
    }

    // creditService.getCreditBalance(store.getState().account.wallet?.publicKey?.toBase58()).then(resp => {
    //     dispatch(setCredits(resp.data.balance));
    // });

    getUserByAuthority(store.getState().account.wallet.publicKey, popProgram).then((u) => {
        dispatch(setCredits(u.balance.toNumber()));
    })
};

// Place to put colyseus client build up stuff?
// A lot of this stuff needs to be collapsed into common objects just
// to make things easier to reason about
const joinPopRoom = (dispatch, popRoomKey, board, canvasCtx, images) => {
    if (!popRoomKey) return;

    const accessToken = localStorage.getItem("pop-access-token"); // I'm not sure if this will be available yet

    // Attempt to join the game here
    gameClient
        .joinOrCreate(popRoomKey, { accessToken })
        .then(room => {
            dispatch(clearBalloons());
            dispatch(clearDarts());
            setTimeout(() => {
                canvasCtx.clearRect(0, 0, CANVAS_SIDE, CANVAS_SIDE);
            }, 500);
            dispatch(setWinningWallet({}));
            dispatch(setWinningPlayer(""));
            dispatch(setWinningName(""));
            dispatch(setPopRoomClient(room));
            dispatch(setSessionId(room.sessionId));
            dispatch(setPlayers(room.state.players.values()));
            dispatch(setGameState(room.state.currentGameState));

            room.onStateChange.once(state => {
                dispatch(setBettingEndsAt({ value: state.bettingEndsAt }));
                dispatch(setGameState(state.currentGameState));
            });

            // Set up darts
            room.state.darts.onAdd = dart => {
                // Do stuff for when a "Player" joins
                const firingAudioClone = firingAudio.cloneNode(true);
                firingAudioClone.volume = store.getState().app.soundVolume / 100;
                firingAudioClone.muted = store.getState().app.popRoomKey !== popRoomKey;
                firingAudioClone.addEventListener(
                    "ended",
                    ev => {
                        ev.target.remove();
                    },
                    false,
                );
                const firingAudioPromise = firingAudioClone.play();
                if (firingAudioPromise) {
                    firingAudioPromise.catch(e => {}).then(() => {});
                }

                const newDart = {
                    x: dart.x,
                    y: dart.y,
                    velocity: {
                        x: dart.velocity.x,
                        y: dart.velocity.y,
                    },
                    angle: dart.angle,
                    label: dart.label,
                };

                // Add the dart to the arena
                dispatch(setDarts({ ...store.getState().app.darts, [dart.label]: new Dart(canvasCtx, images.dart, images.dartMask, newDart, board.getBoundingClientRect()) }));

                // We're setting the
                const labelTokenLength = dart.label.split("_").length;
                const cornerFiring = dart.label.split("_")[labelTokenLength - 1];
                const changingBallista = Object.assign({}, store.getState().app.ballistas);
                changingBallista[cornerFiring]++;

                // Increment the dart toggle to trigger the ballista animation
                dispatch(setBallista({ key: cornerFiring, value: changingBallista[cornerFiring] }));

                dart.onChange = function (changes) {
                    // Hook in stuff for when a "Player Changes"
                    let currentValue = Object.assign({}, store.getState().app.darts[dart.label]);
                    currentValue.x = dart.x;
                    currentValue.y = dart.y;
                    currentValue.angle = dart.angle;
                    let currentVelocity = Object.assign({}, currentValue.velocity);
                    currentVelocity.x = dart.velocity.x;
                    currentVelocity.y = dart.velocity.y;
                    currentValue.velocity = currentVelocity;

                    dispatch(updateDart({ key: dart.label, value: currentValue }));
                };

                dart.onRemove = () => {
                    dispatch(removeDart(dart.label));
                };
            };

            // Set up player Stuff
            room.state.players.onAdd = function (player, sessionId) {
                // Do stuff for when a "Player" joins
                const currentPlayers = store.getState().app.players;
                if (Object.keys(currentPlayers).length > 0 && currentPlayers.constructor === Object) {
                    Object.keys(currentPlayers).map(key => {
                        if (currentPlayers[key].wallet === player.wallet) {
                            dispatch(removePlayer(key));
                        }
                        return null;
                    });
                }

                const newPlayer = {
                    startingBalloons: player.startingBalloons,
                    credits: player.credits,
                    remainingBalloons: player.remainingBalloons,
                    balloonColor: player.balloonColor,
                    chatHandle: player.chatHandle,
                    wallet: player.wallet,
                };
                dispatch(setPlayers({ ...currentPlayers, [sessionId]: newPlayer }));

                player.onChange = function (changes) {
                    // Hook in stuff for when a "Player Changes"
                    const currentPlayer = Object.assign({}, store.getState().app.players[sessionId]);
                    if (!currentPlayer) return { ...currentPlayers };

                    changes.forEach(change => {
                        currentPlayer[change.field] = change.value;
                    });
                    dispatch(updatePlayer({ key: sessionId, value: currentPlayer }));
                };
            };

            // Set up Balloon Stuff
            room.state.balloons.onAdd = (balloon, sessionId) => {
                dispatch(
                    setBalloons({
                        ...store.getState().app.balloons,
                        [balloon.label]: new Balloon(canvasCtx, images[balloon.owner.balloonColor], images.balloonMask, balloon.x, balloon.y),
                    }),
                );

                let currentBalloonSate = "unpopped";

                // Register the on changes
                balloon.onChange = changes => {
                    changes.forEach(change => {
                        if (change.field === "balloonState" && change.previousValue) {
                            const newBalloonSate = translateBalloonState[change.value];
                            const previousBallonState = translateBalloonState[change.previousValue];
                            currentBalloonSate = newBalloonSate;

                            // Catch the popping edge
                            if (newBalloonSate === "popped" && previousBallonState === "unpopped") {
                                // Play a random popping sound from the popping sounds arrays
                                const poppingAudioClone = poppingAudio.cloneNode(true);
                                poppingAudioClone.volume = store.getState().app.soundVolume / 100;
                                poppingAudioClone.muted = store.getState().app.popRoomKey !== popRoomKey;
                                poppingAudioClone.addEventListener(
                                    "ended",
                                    ev => {
                                        ev.target.remove();
                                    },
                                    false,
                                );
                                const poppingAudioPromise = poppingAudioClone.play();
                                if (poppingAudioPromise) {
                                    poppingAudioPromise.catch(e => {}).then(() => {});
                                }
                            }
                        }
                    });

                    if (store.getState().app.balloons[balloon.label]) {
                        dispatch(updateBalloon({ key: balloon.label, value: { state: currentBalloonSate, x: balloon.x, y: balloon.y } }));
                    }
                };

                balloon.onRemove = () => {
                    dispatch(removeBalloon(balloon.label));
                };
            };

            // General Room Infomation
            room.state.onChange = changes => {
                changes.forEach(change => {
                    if (change.field === "currentGameState") {
                        dispatch(setGameState(change.value));
                    }

                    if (change.field === "winningPlayer") {
                        dispatch(setWinningName(""));

                        setTimeout(() => {
                            dispatch(clearBalloons({ key: popRoomKey }));
                            dispatch(clearDarts({ key: popRoomKey }));
                            setTimeout(() => {
                                canvasCtx.clearRect(0, 0, CANVAS_SIDE, CANVAS_SIDE);
                            }, 500);
                        }, 1000);

                        if (!change.value) {
                            dispatch(setWinningWallet({}));
                            dispatch(setWinningPlayer(change.value));
                            return;
                        }
                        getUserByAuthority(new anchor.web3.PublicKey(change.value), popProgram).then((winner) => {
                            dispatch(setWinningName(winner.name));
                            setTimeout(() => {
                                dispatch(setWinningPlayer(change.value));

                                winningAudio.volume = store.getState().app.soundVolume / 100;
                                winningAudio.muted = store.getState().app.popRoomKey !== popRoomKey;
                                const winningAudioPromise = winningAudio.play();
                                if (winningAudioPromise) {
                                    winningAudioPromise.catch(e => {}).then(() => {});
                                }
                            }, 1000);
                        })

                        // userService.getUserByWallet(change.value).then(res => {
                        //     let winningName = "";
                        //     if (res.data.user && res.data.user.userProfile) {
                        //         winningName = res.data.user.userProfile.name;
                        //     }

                        //     dispatch(setWinningName(winningName));
                        //     setTimeout(() => {
                        //         dispatch(setWinningPlayer(change.value));

                        //         winningAudio.volume = store.getState().app.soundVolume / 100;
                        //         winningAudio.muted = store.getState().app.popRoomKey !== popRoomKey;
                        //         const winningAudioPromise = winningAudio.play();
                        //         if (winningAudioPromise) {
                        //             winningAudioPromise.catch(e => {}).then(() => {});
                        //         }
                        //     }, 1000);
                        // });
                    }

                    if (change.field === "bettingEndsAt") {
                        dispatch(setBettingEndsAt({ value: change.value }));
                    }

                    if (change.field === "balloonPrice") {
                        dispatch(setBalloonPrice(change.value));
                    }
                });
            };

            // When somebody leaves the room
            room.state.players.onRemove = function (player, sessionId) {
                // Do stuff for when a "Player" leaves
                dispatch(removePlayer(sessionId));
            };

            room.onMessage("error", error => {
                console.log("Message Error", error);
            });

            room.onMessage("buy-balloon-success", msg => {
                // Set the user Balance
                dispatch(setCredits(msg.balance));
                // console.log('here')
            });

            room.onMessage("game-winner", msg => {
                const winnerWallet = msg.winnerWallet;
                const newCreditBalance = msg.newBalance;
                console.log("msg->", msg);
                refreshWinnerBalance(winnerWallet, dispatch);   
                dispatch(setWinningWallet({ winnerWallet, newCreditBalance }));
                dispatch(setGameStarted(false));
            });

            room.onMessage("update-balance", msg => {
                const wallet = msg.wallet;

                refreshWinnerBalance(wallet, dispatch);
            });

            room.onLeave((client, consented) => {
                dispatch(setPopRoomClient(null));
            });
        })
        .catch(reason => {
            if (reason === ROOM_FULL_FILLED_ERROR) {
                console.error(`Could not join to the room because already full-filled max clients count`);
            }
            console.error(reason);
            dispatch(setGameStarted(false));
        });
};

export default joinPopRoom;
