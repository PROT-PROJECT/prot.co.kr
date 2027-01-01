// 서버가 만든 CSV 를 표로 읽는다. 따옴표 안의 쉼표, 줄바꿈, 겹따옴표("")를 처리한다
export default function parseCsv(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let isQuoted = false;
    const source = text.replace(/^\uFEFF/, '');

    for (let index = 0; index < source.length; index++) {
        const char = source[index];
        if (isQuoted) {
            if (char !== '"') cell += char;
            else if (source[index + 1] === '"') cell += source[++index];
            else isQuoted = false;
        } else if (char === '"') {
            isQuoted = true;
        } else if (char === ',') {
            row.push(cell);
            cell = '';
        } else if (char === '\n') {
            rows.push([...row, cell]);
            row = [];
            cell = '';
        } else if (char !== '\r') {
            cell += char;
        }
    }
    if (cell !== '' || row.length > 0) rows.push([...row, cell]);

    return rows;
}
