import axios from "axios";

export const createHttp = () => {
    const accessToken = localStorage.getItem("pop-access-token");

    const instance = axios.create({
        baseURL: `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/api`,
        responseType: "json",
        headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${accessToken}`,
        },
    });

    instance.interceptors.response.use(
        function (response) {
            return response;
        },
        function (error) {
            if (error.response.status === 401) {
                localStorage.setItem("pop-access-token", "");
            }

            return Promise.reject(error);
        },
    );

    return instance;
};
