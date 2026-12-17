import axios from "axios";

axios.defaults.baseURL = "/api";
axios.defaults.headers.common.Authorization = "Bearer " + sessionStorage.getItem("token");

export function logout() {
    sessionStorage.removeItem("token");
    window.location.hash = "/";
    window.location.reload();
}

export function showError(error) {
    if (error.response?.status === 401) return logout();
    alert(error.response?.data?.error || error.message);
}

export function today() {
    return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
}

export function money(value) {
    return "₹" + value.toLocaleString("en-IN");
}
