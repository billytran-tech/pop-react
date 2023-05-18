import { createHttp } from "./http.common";

class GamePlayerService {
    getGamePlayers() {
        return createHttp().get("/gamePlayer");
    }
}

export default new GamePlayerService();