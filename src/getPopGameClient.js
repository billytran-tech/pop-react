import * as Colyseus from "colyseus.js";
import logger from "loglevel";

import balloonAssets from "./assetObjects/balloons";

let gameClient;
let popRoom;

const balloonColors = ["red", "blue", "pink", "yellow", "purple"];

const poppingAudio = new Audio("./assets/sounds/balloon_popping.mp3");
const poppingAlt = new Audio("./assets/sounds/balloon_popping_alt.mp3");

const poppingSounds = [poppingAudio, poppingAlt];

export const translateBalloonState = {
  1: "unpopped",
  2: "popping",
  3: "popped",
};

// Place to put colyseus client build up stuff?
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
  setError,
}) => {
  if (!gameClient) {
    console.log("HOST", process.env.REACT_APP_BASE_URL);
    gameClient = new Colyseus.Client(`wss://${process.env.REACT_APP_BASE_URL}`);

    // Attempt to join the game here
    gameClient.joinOrCreate("state_handler").then((room_instance) => {
      const room = room_instance;
      // console.log(room_instance.state);

      // console.log("Room Players", Array.from(room.state.players.keys()));

      popRoom = room;
      setPopRoom(popRoom);

      console.log("Room Instance", room);
      setPlayerSessionId(room.sessionId);

      // Set up darts
      room.state.darts.onAdd = (dart) => {
        // Do stuff for when a "Player" joins
        logger.debug("Dart Added", dart);
        // console.log(dart);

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

        console.log("Corner firing", cornerFiring);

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

            // console.log("CurrentValue", currentValue);
            console.log("Dart Change", changes);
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

          // setPlayers((currentPlayers) => {
          //   const changingPlayer = currentPlayers[sessionId];

          //   console.log("CHANGES FOR PLASYE", changes);
          //   changingPlayer.credits = player.credits;
          //   changingPlayer.startingBalloons = player.startingBalloons;
          //   changingPlayer.remainingBalloons = player.remainingBalloons;

          //   console.log("Changing Player", changingPlayer);

          //   return {
          //     ...currentPlayers,
          //     [player.sessionId]: changingPlayer,
          //   };
          // });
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

          // console.log("New Balloon", newBalloon);

          return {
            ...currentBalloons,
            [balloon.label]: newBalloon,
          };
        });

        // Register the on changes
        balloon.onChange = (changes) => {
          setBalloons((currentBalloonValues) => {
            const currentValue = currentBalloonValues[balloon.label];

            // console.log("Update Baloon", new Date());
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
    });
  }

  return gameClient;
};

export default {
  getPopGameClient,
  gameClient,
  popRoom,
};
