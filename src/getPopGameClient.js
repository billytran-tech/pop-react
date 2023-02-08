import * as Colyseus from "colyseus.js";
import logger from "loglevel";

import balloonAssets from "./assetObjects/balloons";

let gameClient;
let popRoom;

const balloonColors = ["red", "blue", "pink", "yellow", "purple"];
const balloonColorAssignments = {};

const poppingAudio = new Audio("./assets/sounds/balloon_pop.mp3");

export const translateBalloonState = {
  1: "unpopped",
  2: "popping",
  3: "popped",
};

// Place to put colyseus client build up stuff?
const getPopGameClient = async ({
  setPlayers,
  setBalloons,
  setGameState,
  setDarts,
  setPlayerSessionId,
  getCurrentPlayers,
}) => {
  if (!gameClient) {
    gameClient = new Colyseus.Client("ws://localhost:2567");

    // Attempt to join the game here
    await gameClient.joinOrCreate("state_handler").then((room_instance) => {
      const room = room_instance;
      // console.log(room_instance.state);

      console.log("Room Players", Array.from(room.state.players.keys()));

      popRoom = room;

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

        setDarts((currentDarts) => {
          return {
            ...currentDarts,
            [dart.label]: newDart,
          };
        });

        dart.onChange = function (changes) {
          // Hook in stuff for when a "Player Changes"
          setDarts((currentDarts) => {
            const currentValue = currentDarts[dart.label];

            // console.log("CurrentValue", currentValue);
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
        // logger.debug("Player Added", player);

        const newPlayer = {
          startingBalloons: player.startingBalloons,
          credits: player.credits,
          remainingBalloons: player.remainingBalloons,
        };

        console.log(newPlayer);

        setPlayers((currentPlayers) => {
          return {
            ...currentPlayers,
            [sessionId]: newPlayer,
          };
        });

        player.onChange = function (changes) {
          // Hook in stuff for when a "Player Changes"
        };
      };

      // Set up Balloon Stuff
      room.state.balloons.onAdd = (balloon, sessionId) => {
        setBalloons((currentBalloons) => {
          const balloonOwner = balloon.owner.sessionId;
          const currentAssignment = balloonColorAssignments[balloonOwner];

          if (!currentAssignment) {
            balloonColorAssignments[balloonOwner] =
              balloonColors.shift(balloonColors);
          }

          const newBalloon = {
            ...balloon,
            balloonState: translateBalloonState[balloon.balloonState],
            poppedAnimationRun: false,
            color: balloonColorAssignments[balloonOwner],
          };

          console.log("New Balloon", newBalloon);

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

            console.log("Current balloon", currentValue);
            console.log("Balloon change", changes);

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
                  console.log("Balloon Popped");
                  poppingAudio.play();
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
          console.log("Balloon Was removed ", balloon);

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
          }
        });
      };

      // When somebody leaves the room
      room.state.players.onRemove = function (player, sessionId) {};
    });
  }

  return gameClient;
};

export default {
  getPopGameClient,
  gameClient,
  popRoom,
};
