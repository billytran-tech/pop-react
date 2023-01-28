import * as Colyseus from "colyseus.js";
import logger from "loglevel";

let gameClient;

// Place to put colyseus client build up stuff?
const getPopGameClient = ({ setPlayers }) => {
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

        const newPlayer = {};
        newPlayer[sessionId] = {
          balloons: [],
          credits: 0,
        };

        setPlayers((currentPlayers) => {
          console.log("Setting player");
          console.log("new Player", newPlayer);
          console.log("Current Players", currentPlayers);
          // console.log("Current Players", ...currentPlayers);
          const updatedPlayers = { ...currentPlayers, ...newPlayer };
          console.log("Updated Players", updatedPlayers);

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
