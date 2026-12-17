export function today() {
    return new Date().toISOString().slice(0, 10);
}

export function validDate(value) {
    if (typeof value !== "string") return false;
    const date = new Date(value);
    return !isNaN(date.getTime());
}
