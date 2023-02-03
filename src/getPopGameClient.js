import * as Colyseus from "colyseus.js";
import logger from "loglevel";

let gameClient;

const translateBalloonState = {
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
}) => {
  if (!gameClient) {
    gameClient = new Colyseus.Client("ws://localhost:2567");

    // Attempt to join the game here
    gameClient.joinOrCreate("state_handler").then((room_instance) => {
      const room = room_instance;
      console.log(room_instance.state);

      console.log("Room Players", Array.from(room.state.players.keys()));

      // Set up darts
      room.state.darts.onAdd = (dart) => {
        // Do stuff for when a "Player" joins
        logger.debug("Dart Added", dart);
        console.log(dart);

        const newDart = {
          x: dart.x,
          y: dart.y,
          velocity: {
            x: dart.velocity.x,
            y: dart.velocity.y,
          },
          angle: dart.angle,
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

            console.log("CurrentValue", currentValue);
            currentValue.x = dart.x - 50 + 20;
            currentValue.y = dart.y - 50 + 20;
            currentValue.velocity.x = dart.velocity.x;
            currentValue.velocity.y = dart.velocity.y;
            currentValue.angle = dart.angle;

            return {
              ...currentDarts,
              [dart.label]: currentValue,
            };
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
        // Add it to the game
        console.log("added", balloon);
        setBalloons((currentBalloons) => {
          return {
            ...currentBalloons,
            [balloon.label]: {
              ...balloon,
              balloonState: translateBalloonState[balloon.balloonState],
            },
          };
        });

        // Register the on changes
        balloon.onChange = (change) => {
          setBalloons((currentBalloonValues) => {
            const currentValue = currentBalloonValues[balloon.label];

            currentValue.x = balloon.x - 50 + 20;
            currentValue.y = balloon.y - 50 + 20;

            currentValue.balloonState =
              translateBalloonState[balloon.balloonState];
            console.log("change", currentValue);

            return {
              ...currentBalloonValues,
              [balloon.label]: currentValue,
            };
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

export default getPopGameClient;
