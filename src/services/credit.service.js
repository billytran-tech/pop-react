import { createHttp } from "./http.common";

class CreditService {
    getCreditsHistory(wallet) {
        return createHttp().get(`/credits/history?wallet=${wallet}`);
    }

    getCreditBalance(wallet) {
        return createHttp().get(`/credits?wallet=${wallet}`);
    }

    deposit(creditDepositAmount, tx) {
        return createHttp().post("/credits", { creditDepositAmount, tx });
    }

    withdraw(withdrawAmount) {
        return createHttp().post("/credits/withdraw", { withdrawAmount });
    }
}

const creditService = new CreditService();

export default creditService;
