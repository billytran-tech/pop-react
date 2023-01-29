import * as Colyseus from "colyseus.js";
import logger from "loglevel";

let gameClient;

// Place to put colyseus client build up stuff?
const getPopGameClient = ({ setPlayers, setBalloons }) => {
  if (!gameClient) {
    gameClient = new Colyseus.Client("ws://localhost:2567");

    // Attempt to join the game here
    gameClient.joinOrCreate("state_handler").then((room_instance) => {
      const room = room_instance;

      console.log("Room Players", Array.from(room.state.players.keys()));

      room.state.darts.onAdd = (dart) => {
        dart.onChange = function (changes) {};
      };

      room.state.players.onAdd = function (player, sessionId) {
        // Do stuff for when a "Player" joins
        logger.debug("Player Added", player);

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

      // For when balloons change
      room.state.balloons.onAdd = (balloon, sessionId) => {
        // Add it to the game
        setBalloons((currentBalloons) => {
          return { ...currentBalloons, [balloon.label]: balloon };
        });

        // Register the on changes
        balloon.onChange = (change) => {
          setBalloons((currentBalloonValues) => {
            const currentValue = currentBalloonValues[balloon.label];
            currentValue.x = balloon.x;
            currentValue.y = balloon.y;

            return {
              ...currentBalloonValues,
              [balloon.label]: currentValue,
            };
          });
        };
      };

      room.state.onChange = (changes) => {
        changes.map((change) => {
          if (change.field == "currentGameState") {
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
