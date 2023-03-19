import { createHttp } from "./http.common";

class UserService {
    getUser() {
        return createHttp().get("/me");
    }

    getProfileById(userId) {
        return createHttp().get(`/profileById?userId=${userId}`);
    }

    getProfileByPersonalCode(userId) {
        return createHttp().get(`/profileByPersonalCode?userId=${userId}`);
    }

    createProfile(username, affiliateCode, discordToken) {
        return createHttp().post("/signUp", {username, affiliateCode, personalCode: Math.random().toString(), discord: discordToken, twitter: ""});
    }
}

export default new UserService();
