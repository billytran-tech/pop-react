import { createHttp } from "./http.common";

class LeaderboardService {
    getLeaderboard(usersPerPage, pageIndex, board, period) {
        return createHttp().get(`/leaderboard?usersPerPage=${usersPerPage}&pageIndex=${pageIndex}&board=${board}&period=${period}`);
    }
}

const leaderboardService = new LeaderboardService();

export default leaderboardService;
