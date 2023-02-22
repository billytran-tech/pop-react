import * as Colyseus from "colyseus.js";
import logger from "loglevel";

let gameClient;
let popRoom;

const poppingAudio = new Audio("./assets/sounds/balloon_popping.mp3");
const poppingAlt = new Audio("./assets/sounds/balloon_popping_alt.mp3");

const poppingSounds = [poppingAudio, poppingAlt];

export const translateBalloonState = {
  1: "unpopped",
  2: "popping",
  3: "popped",
};

// Place to put colyseus client build up stuff?
// A lot of this stuff needs to be collapsed into common objects just
// to make things easier to reason about
const getPopGameClient = ({
  setPlayers,
  setBalloons,
  setGameState,
  setDarts,
  setPlayerSessionId,
  setBallistas,
  setPopRoom,
  setCredits,
  setWinningPlayer,
  setBettingEndsAt,
  setWinningWallet,
  setError,
}) => {
  if (!gameClient) {
    gameClient = new Colyseus.Client(
      `${process.env.REACT_APP_WS_PROTOCOL}://${process.env.REACT_APP_BASE_URL}`
    );

    // Attempt to join the game here
    gameClient.joinOrCreate("state_handler").then((room_instance) => {
      const room = room_instance;

      popRoom = room;
      setPopRoom(popRoom);

      console.log("Room Instance", room);
      setPlayerSessionId(room.sessionId);

      // Set up darts
      room.state.darts.onAdd = (dart) => {
        // Do stuff for when a "Player" joins
        logger.debug("Dart Added", dart);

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
        setDarts((currentDarts) => {
          return {
            ...currentDarts,
            [dart.label]: newDart,
          };
        });

        // We're setting the
        const labelTokenLength = dart.label.split("_").length;
        const cornerFiring = dart.label.split("_")[labelTokenLength - 1];

        // Increment the dart toggle to trigger the ballista animation
        setBallistas((currentBallistas) => {
          console.log("Setting ballista value");

          return {
            ...currentBallistas,
            [cornerFiring]: ++currentBallistas[cornerFiring],
          };
        });

        dart.onChange = function (changes) {
          // Hook in stuff for when a "Player Changes"
          setDarts((currentDarts) => {
            const currentValue = currentDarts[dart.label];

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
          setDarts((currentDarts) => {
            delete currentDarts[dart.label];

            return { ...currentDarts };
          });
        };
      };

      // Set up player Stuff
      room.state.players.onAdd = function (player, sessionId) {
        // Do stuff for when a "Player" joins
        logger.debug("Player Added", player);

        const newPlayer = {
          startingBalloons: player.startingBalloons,
          credits: player.credits,
          remainingBalloons: player.remainingBalloons,
          balloonColor: player.balloonColor,
        };

        console.log("New Player", newPlayer);

        setPlayers((currentPlayers) => {
          return {
            ...currentPlayers,
            [sessionId]: newPlayer,
          };
        });

        player.onChange = function (changes) {
          // Hook in stuff for when a "Player Changes"
          setPlayers((currentPlayers) => {
            const changingPlayer = currentPlayers[sessionId];

            changes.map((change) => {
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
        setBalloons((currentBalloons) => {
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
        balloon.onChange = (changes) => {
          setBalloons((currentBalloonValues) => {
            const currentValue = currentBalloonValues[balloon.label];

            currentValue.x = balloon.x;
            currentValue.y = balloon.y;

            changes.map((change) => {
              if (change.field == "balloonState") {
                const newBalloonSate = translateBalloonState[change.value];
                const previousBallonState =
                  translateBalloonState[change.previousValue];
                currentValue.balloonState = newBalloonSate;

                // Catch the popping edge
                if (
                  newBalloonSate == "popped" &&
                  previousBallonState == "unpopped"
                ) {
                  // Play a random popping sound from the popping sounds arrays
                  const randomPopSoundsIndex = Math.floor(
                    Math.random() * poppingSounds.length
                  );
                  const randomPoppingSound =
                    poppingSounds[randomPopSoundsIndex];
                  randomPoppingSound.cloneNode(true).play();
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
          // console.log("Balloon Was removed ", balloon);

          setBalloons((currentBalloons) => {
            delete currentBalloons[balloon.label];

            return { ...currentBalloons };
          });
        };
      };

      // General Room Infomation
      room.state.onChange = (changes) => {
        changes.map((change) => {
          if (change.field == "currentGameState") {
            setGameState(change.value);
          }

          if (change.field == "winningPlayer") {
            setWinningPlayer(change.value);
          }

          if (change.field === "bettingEndsAt") {
            setBettingEndsAt(change.value);
          }
        });
      };

      // When somebody leaves the room
      room.state.players.onRemove = function (player, sessionId) {};

      room.onMessage("error", (error) => {
        console.log("Error", error);
        // setError(error);
      });

      room.onMessage("buy-balloon-success", (msg) => {
        console.log("Balloon Success", msg);
        // Refresh user balance
        setCredits(msg.balance);
      });

      room.onMessage("game-winner", (msg) => {
        const winnerWallet = msg.winnerWallet;
        const newCreditBalance = msg.newBalance;

        console.log("Winner message", msg);

        setWinningWallet({ winnerWallet, newCreditBalance });
      });
    });
  }

  return gameClient;
};

export default {
  getPopGameClient,
  gameClient,
  popRoom,
};
