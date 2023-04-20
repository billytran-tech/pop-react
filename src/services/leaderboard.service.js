import { createHttp } from "./http.common";

class LeaderboardService {
    getLeaderboard(usersPerPage, pageIndex, board, period) {
        return createHttp().get(`/leaderboard?usersPerPage=${usersPerPage}&pageIndex=${pageIndex}&board=${board}&period=${period}`);
    }
}

export default new LeaderboardService();
