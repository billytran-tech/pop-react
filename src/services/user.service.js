import { createHttp } from "./http.common";

class UserService {
    getUserByWallet(wallet) {
        return createHttp().get(`/user?wallet=${wallet}`);
    }

    getUserByName(name) {
        return createHttp().get(`/user?name=${name}`);
    }

    getAllUsers() {
        return createHttp().get("/users");
    }

    createProfile(name, affiliateCode, discord) {
        return createHttp().post("/signUp", { name, affiliateCode, discord, twitter: "" });
    }

    updateProfile(name) {
        return createHttp().put("/myProfile", { name });
    }
}

const userService = new UserService();

export default userService;
