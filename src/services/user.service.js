import { createHttp } from "./http.common";

class UserService {
    getUser() {
        return createHttp().get("/me");
    }

    getProfileByWallet() {
        return createHttp().get("/myProfile");
    }

    getProfileByUserName(name) {
        return createHttp().get(`/profileByUserName?name=${name}`);
    }

    createProfile(name, affiliateCode, discord) {
        return createHttp().post("/signUp", { name, affiliateCode, discord, twitter: "" });
    }
}

export default new UserService();
