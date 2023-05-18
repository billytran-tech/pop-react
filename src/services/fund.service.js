import { createHttp } from "./http.common";

class FundService {
    addFund(txHash) {
        return createHttp().post("/fund", {txHash});
    }
    getFunds() {
        return createHttp().get("/fund");
    }
}

export default new FundService();