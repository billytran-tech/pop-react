import fromExponential from "from-exponential";

export const trimNumber = (number = 0, precision) => {
    const array = fromExponential(number).split(".");
    if (array.length === 1) return fromExponential(number);
    array.push(array.pop().substring(0, precision));
    const trimmedNumber = array.join(".");
    return trimmedNumber;
};

export const trimString = str => {
    let formattedStr;

    if (str?.length > 12) {
        formattedStr = `${str.slice(0, 6)}...${str.slice(str.length - 6, str.length)}`;
    } else {
        formattedStr = str;
    }

    return formattedStr;
};

export const getFormattedDate = parsedDate => {
    const date = new Date(parsedDate);

    return `${(date.getMonth() + 1).toString().padStart(2, "0")}/${date.getDate().toString().padStart(2, "0")}/${date.getFullYear().toString()} ${(date.getHours() + 1)
        .toString()
        .padStart(2, "0")}:${(date.getMinutes() + 1).toString().padStart(2, "0")}:${(date.getSeconds() + 1).toString().padStart(2, "0")}`;
};

export const getCleanValue = val => {
    return val ? val : 0;
};
