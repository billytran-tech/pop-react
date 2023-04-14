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

    getPagedUsers(usersPerPage, pageIndex, sortBy) {
        return createHttp().get(`/users?usersPerPage=${usersPerPage}&pageIndex=${pageIndex}&sortBy=${sortBy}`);
    }

    createProfile(name, affiliateCode, discord) {
        return createHttp().post("/signUp", { name, affiliateCode, discord, twitter: "" });
    }

    updateProfile(name) {
        return createHttp().put("/myProfile", { name });
    }
}

export default new UserService();
