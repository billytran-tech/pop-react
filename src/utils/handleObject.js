export const getEmptyObjectByKeys = keys => {
    let object = {};
    for (let i = 0; i < keys.length; i++) {
        object[keys[i]] = [];
    }
    return object;
};
