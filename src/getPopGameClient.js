import * as Colyseus from "colyseus.js";
import logger from "loglevel";

let gameClient;

// Place to put colyseus client build up stuff?
const getPopGameClient = ({ setPlayers }) => {
  if (!gameClient) {
    logger.debug("Creating new game Client");
    gameClient = new Colyseus.Client("ws://localhost:2567");

    // Attempt to join the game here
    gameClient.joinOrCreate("state_handler").then((room_instance) => {
      const room = room_instance;

      let dart; // Dart aka Ballista or thng that can pop balloons
      const players = {};

      room.state.darts.onAdd = (dart) => {
        dart.onChange = function (changes) {};
      };

      room.state.players.onAdd = function (player, sessionId) {
        // Do stuff for when a "Player" joins
        logger.debug("Player Added", player);

        const newPlayer = {};
        newPlayer[sessionId] = player;

        setPlayers((currentPlayers) => {
          return {
            ...currentPlayers,
            ...newPlayer,
          };
        });

        player.onChange = function (changes) {
          // Hook in stuff for when a "Player Changes"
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
