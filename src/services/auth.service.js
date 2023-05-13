import { createHttp } from "./http.common";

class AuthService {
    login(publicKey, signature) {
        return createHttp().post("/doLogin", { publicKey, signature });
    }
}

const authService = new AuthService();

export default authService;
