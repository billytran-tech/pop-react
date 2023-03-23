import * as Colyseus from "colyseus.js";
import logger from "loglevel";
import { ItemPositionFeed } from "./ItemPositionFeed.js";
import firingSound from "./assets/sounds/arrow_firing.mp3";
import winningSound from "./assets/sounds/win-sound.wav";
import { wsUrl } from "./services/http.common.js";

let popGameClient;
let joiningGame = false;
let popRoom;

const itemPosFeed = ItemPositionFeed.getItemPositionFeed();

const poppingAudio = new Audio("./assets/sounds/balloon_popping_alt.mp3");

const poppingSounds = [poppingAudio];

export const translateBalloonState = {
    1: "unpopped",
    2: "popping",
    3: "popped",
};

// Place to put colyseus client build up stuff?
// A lot of this stuff needs to be collapsed into common objects just
// to make things easier to reason about
const getPopGameClient = (
    popRoomKey,
    {
        setPlayers,
        setBalloons,
        setGameState,
        setDarts,
        setPlayerSessionId,
        setBallistas,
        setPopRoomClient,
        setCredits,
        setWinningPlayer,
        setBettingEndsAt,
        setWinningWallet,
        setBalloonPrice,
        refreshWinnerBalance,
        setError,
    },
) => {
    const firingAudio = new Audio(firingSound);
    const winningAudio = new Audio(winningSound);

    const gameClient = getGameClient();
    // Check what room we're already connected to
    if (joiningGame || popRoom?.name === popRoomKey) {
        console.log("Already joining a game or connected to", popRoomKey);

        return;
    }

    joiningGame = true;
    const accessToken = localStorage.getItem("pop-access-token"); // I'm not sure if this will be available yet

    // Attempt to join the game here
    gameClient
        .joinOrCreate(popRoomKey, { accessToken })
        .then(room_instance => {
            const room = room_instance;

            logger.debug(`Joining New Room ${popRoomKey}`);

            popRoom = room;
            setPopRoomClient(popRoom);
            setPlayerSessionId(room.sessionId);
            setPlayers(room.state.players.values()); // reset players when join another room
            setGameState(room.state.currentGameState);

            room.onStateChange.once(state => {
                setBettingEndsAt({ value: state.bettingEndsAt });
                setGameState(state.currentGameState);
            });

            // Set up darts
            room.state.darts.onAdd = dart => {
                // Do stuff for when a "Player" joins
                logger.debug("Dart Added", dart);

                const firingAudioPromise = firingAudio.play();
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
                setDarts(currentDarts => {
                    return {
                        ...currentDarts,
                        [dart.label]: newDart,
                    };
                });

                // We're setting the
                const labelTokenLength = dart.label.split("_").length;
                const cornerFiring = dart.label.split("_")[labelTokenLength - 1];

                // Increment the dart toggle to trigger the ballista animation
                setBallistas(currentBallistas => {
                    return {
                        ...currentBallistas,
                        [cornerFiring]: ++currentBallistas[cornerFiring],
                    };
                });

                dart.onChange = function (changes) {
                    // Hook in stuff for when a "Player Changes"

                    setDarts(currentDarts => {
                        const currentValue = currentDarts[dart.label];

                        // Check for a position change
                        // TODO: Maybe we should actually be looking at the on state chage hook rather than indiviudual hooks
                        // if (currentValue.x !== dart.x || currentValue.y !== dart.y) {
                        //   console.log("Updating dart position", dart.label);
                        //   const positionFeed = ItemPositionFeed.getItemPositionFeed();

                        //   positionFeed.addPositionDelta(dart.label, dart.x, dart.y);
                        // }

                        currentValue.x = dart.x;
                        currentValue.y = dart.y;
                        currentValue.velocity.x = dart.velocity.x;
                        currentValue.velocity.y = dart.velocity.y;
                        currentValue.angle = dart.angle;

                        return {
                            ...currentDarts,
                            [dart.label]: currentValue,
                        };
                    });
                };

                dart.onRemove = () => {
                    setDarts(currentDarts => {
                        delete currentDarts[dart.label];

                        return { ...currentDarts };
                    });
                };
            };

            // Set up player Stuff
            room.state.players.onAdd = function (player, sessionId) {
                // Do stuff for when a "Player" joins
                logger.debug("Player Added", player);

                setPlayers(currentPlayers => {
                    if (Object.keys(currentPlayers).length > 0 && currentPlayers.constructor === Object) {
                        Object.keys(currentPlayers).map(key => {
                            if (currentPlayers[key].wallet === player.wallet) {
                                delete currentPlayers[key];
                            }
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

                    return {
                        ...currentPlayers,
                        [sessionId]: newPlayer,
                    };
                });

                player.onChange = function (changes) {
                    // Hook in stuff for when a "Player Changes"
                    setPlayers(currentPlayers => {
                        const changingPlayer = currentPlayers[sessionId];
                        if (!changingPlayer) return { ...currentPlayers };

                        changes.forEach(change => {
                            changingPlayer[change.field] = change.value;
                        });

                        return {
                            ...currentPlayers,
                            [player.sessionId]: changingPlayer,
                        };
                    });
                };
            };

            // Set up Balloon Stuff
            room.state.balloons.onAdd = (balloon, sessionId) => {
                setBalloons(currentBalloons => {
                    const newBalloon = {
                        ...balloon,
                        balloonState: translateBalloonState[balloon.balloonState],
                        poppedAnimationRun: false,
                        color: balloon.owner.balloonColor,
                    };

                    return {
                        ...currentBalloons,
                        [balloon.label]: newBalloon,
                    };
                });

                // Register the on changes
                balloon.onChange = changes => {
                    setBalloons(currentBalloonValues => {
                        const currentValue = currentBalloonValues[balloon.label];

                        // // Check for a position change
                        // if (currentValue.x !== balloon.x || currentValue.y !== balloon.y) {
                        //   const positionFeed = ItemPositionFeed.getItemPositionFeed();

                        //   positionFeed.addPositionDelta(
                        //     balloon.label,
                        //     balloon.x,
                        //     balloon.y
                        //   );
                        // }

                        currentValue.x = balloon.x;
                        currentValue.y = balloon.y;

                        changes.forEach(change => {
                            if (change.field === "balloonState" && change.previousValue) {
                                const newBalloonSate = translateBalloonState[change.value];
                                const previousBallonState = translateBalloonState[change.previousValue];
                                currentValue.balloonState = newBalloonSate;

                                // Catch the popping edge
                                if (newBalloonSate === "popping" && previousBallonState === "unpopped") {
                                    // Play a random popping sound from the popping sounds arrays
                                    const randomPopSoundsIndex = Math.floor(Math.random() * poppingSounds.length);
                                    const randomPoppingSound = poppingSounds[randomPopSoundsIndex];
                                    const randomPoppingSoundPromise = randomPoppingSound.cloneNode(true).play();
                                    if (randomPoppingSoundPromise) {
                                        randomPoppingSoundPromise.catch(e => {}).then(() => {});
                                    }
                                }
                            }
                        });

                        return {
                            ...currentBalloonValues,
                            [balloon.label]: currentValue,
                        };
                    });
                };

                balloon.onRemove = () => {
                    setBalloons(currentBalloons => {
                        delete currentBalloons[balloon.label];

                        return { ...currentBalloons };
                    });
                };
            };

            // General Room Infomation
            room.state.onChange = changes => {
                changes.forEach(change => {
                    if (change.field === "currentGameState") {
                        setGameState(change.value);

                        if (change.value === "game-over" && change.previousValue === "running") {
                            console.log("Game over edge");
                        }
                    }

                    if (change.field === "winningPlayer") {
                        setTimeout(() => {
                            setWinningPlayer(change.value);
                            const winningAudioPromise = winningAudio.play();
                            if (winningAudioPromise) {
                                winningAudioPromise.catch(e => {}).then(() => {});
                            }
                        }, 2000);
                    }

                    if (change.field === "bettingEndsAt") {
                        console.log("Betting change value", change.value);
                        setBettingEndsAt({ value: change.value });
                    }

                    if (change.field === "balloonPrice") {
                        console.log("Setting balloon Price");
                        setBalloonPrice(change.value);
                    }
                });
            };

            // When somebody leaves the room
            room.state.players.onRemove = function (player, sessionId) {
                // Do stuff for when a "Player" leaves
                console.log("Player Removed", player);

                // Check the pubkey or something here to know if we should show
                const accessToken = localStorage.getItem("pop-access-token");
                if (accessToken) {
                }

                setPlayers(currentPlayers => {
                    delete currentPlayers[sessionId];

                    return { ...currentPlayers };
                });
            };

            room.onMessage("error", error => {
                console.log("Error", error);
                // setError(error);
            });

            room.onMessage("buy-balloon-success", msg => {
                // Set the user Balance
                setCredits(msg.balance);
            });

            room.onMessage("game-winner", msg => {
                const winnerWallet = msg.winnerWallet;
                const newCreditBalance = msg.newBalance;

                console.log("Received winning message");
                refreshWinnerBalance(winnerWallet);
                setWinningWallet({ winnerWallet, newCreditBalance });
            });

            room.onMessage("update-balance", msg => {
                const wallet = msg.wallet;

                console.log("Received balance updated message", wallet);
                refreshWinnerBalance(wallet);
            });

            room.onLeave((client, consented) => {
                console.log("Leavintg Room");

                // setGameState("purgatory");
            });
        })
        .finally(() => {
            logger.debug(`Set joining room to false`);
            joiningGame = false;
        });

    return gameClient;
};

const getGameClient = () => {
    if (!popGameClient) {
        popGameClient = new Colyseus.Client(`${wsUrl}`);
    }

    return popGameClient;
};

const gameClientObject = {
    getPopGameClient,
    getGameClient,
    popRoom,
};

export default gameClientObject;
