// 회원 엑셀 일괄 등록 파일 읽기. .xlsx(첫 시트)와 .csv 를 서버에 보낼 행 목록으로 바꾼다. 라이브러리 없이 브라우저 기능만 쓴다

export const MEMBER_IMPORT_MAX_ROWS = 500;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const COLUMNS = [
    ['name', '이름'],
    ['contact', '휴대폰 번호'],
    ['started_on', '시작일'],
    ['membership_days', '회원권 남은 이용일'],
    ['membership_name', '회원권 이름'],
    ['trainer_contact', '트레이너 휴대폰 번호'],
    ['pt_count', 'PT 남은 횟수'],
    ['pt_days', 'PT 남은 이용일'],
    ['pt_name', 'PT 상품 이름'],
    ['pt_unit_price', 'PT 1회 금액'],
];

const REQUIRED_KEYS = ['name', 'contact', 'started_on'];

const toHeaderKey = label => String(label ?? '').replace(/\s/g, '').toLowerCase();

export const downloadMemberImportTemplate = () => {
    const header = COLUMNS.map(([, label]) => label).join(',');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([`\uFEFF${header}\r\n`], {type: 'text/csv;charset=utf-8'}));
    link.download = '회원_일괄등록_양식.csv';
    link.click();
    URL.revokeObjectURL(link.href);
};

const parseCsv = text => {
    const rows = [[]];
    let cell = '';
    let isQuoted = false;
    for (let i = 0; i < text.length; i += 1) {
        const char = text[i];
        if (isQuoted) {
            if (char !== '"') cell += char;
            else if (text[i + 1] === '"') {
                cell += '"';
                i += 1;
            } else isQuoted = false;
        } else if (char === '"' && cell === '') isQuoted = true;
        else if (char === ',' || char === '\n') {
            rows[rows.length - 1].push(cell);
            cell = '';
            if (char === '\n') rows.push([]);
        } else if (char !== '\r') cell += char;
    }
    rows[rows.length - 1].push(cell);
    return rows;
};

// 한글 엑셀이 저장한 CSV 는 UTF-8 이 아니라 CP949(euc-kr)일 수 있다
const decodeCsv = buffer => {
    try {
        return new TextDecoder('utf-8', {fatal: true}).decode(buffer);
    } catch {
        return new TextDecoder('euc-kr').decode(buffer);
    }
};

// 따옴표 없는 50,000 은 두 칸으로 나뉘어 50원이 된다. 첫 줄보다 칸이 많은 줄은 받지 않는다 (밀린 마지막 칸이 빈 값일 수 있어 칸 수로 본다. 쉼표로 나누는 CSV 만)
const assertCsvWidth = table => {
    const lines = table.map((cells, index) => ({number: index + 1, cells})).filter(line => line.cells.some(cell => cell.trim() !== ''));
    const wide = lines.filter(line => line.cells.length > lines[0].cells.length).map(line => line.number);

    if (wide.length > 0) throw new Error(`${wide.slice(0, 3).join(', ')}번째 줄${wide.length > 3 ? ' 등' : ''}의 칸이 첫 줄보다 많아요. 금액은 50000 처럼 쉼표 없이 적어 주세요.`);
};

// xlsx 는 XML 파일을 묶은 zip 이다. 끝의 목록(central directory)을 읽어 이름으로 꺼낸다
const openZip = buffer => {
    const view = new DataView(buffer);
    const decoder = new TextDecoder();
    let end = buffer.byteLength - 22;
    while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end -= 1;
    const entries = new Map();
    let offset = view.getUint32(end + 16, true);
    for (let i = view.getUint16(end + 10, true); i > 0; i -= 1) {
        const nameLength = view.getUint16(offset + 28, true);
        const local = view.getUint32(offset + 42, true);
        const name = decoder.decode(new Uint8Array(buffer, offset + 46, nameLength));
        const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
        entries.set(name, {method: view.getUint16(offset + 10, true), data: new Uint8Array(buffer, start, view.getUint32(offset + 20, true))});
        offset += 46 + nameLength + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true);
    }

    return async name => {
        const entry = entries.get(name);
        if (!entry) return null;
        const stream = new Blob([entry.data]).stream();
        const text = await new Response(entry.method === 8 ? stream.pipeThrough(new DecompressionStream('deflate-raw')) : stream).text();
        return new DOMParser().parseFromString(text, 'application/xml');
    };
};

const byTag = (node, tag) => Array.from(node.getElementsByTagNameNS('*', tag));

const textOf = node => byTag(node, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');

const toColumnIndex = reference => Array.from(reference.match(/^[A-Z]+/)[0]).reduce((index, letter) => index * 26 + letter.charCodeAt(0) - 64, 0) - 1;

const readFirstSheet = async buffer => {
    const read = openZip(buffer);
    const workbook = await read('xl/workbook.xml');
    const relations = await read('xl/_rels/workbook.xml.rels');
    const sheetId = byTag(workbook, 'sheet')[0].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    const target = byTag(relations, 'Relationship').find(relation => relation.getAttribute('Id') === sheetId).getAttribute('Target');
    const sheet = await read(target.startsWith('/') ? target.slice(1) : `xl/${target}`);
    const shared = await read('xl/sharedStrings.xml');
    const sharedTexts = shared ? byTag(shared, 'si').map(textOf) : [];

    const table = [];
    byTag(sheet, 'row').forEach((row, rowIndex) => {
        const cells = [];
        byTag(row, 'c').forEach((cell, cellIndex) => {
            const type = cell.getAttribute('t');
            const value = byTag(cell, 'v')[0]?.textContent ?? '';
            let text = value;
            if (type === 's') text = sharedTexts[Number(value)] ?? '';
            else if (type === 'inlineStr') text = textOf(cell);
            else if ((type === null || type === 'n') && value !== '') text = String(Number(value));
            const reference = cell.getAttribute('r');
            cells[reference ? toColumnIndex(reference) : cellIndex] = text;
        });
        table[row.getAttribute('r') ? Number(row.getAttribute('r')) - 1 : rowIndex] = cells;
    });
    // 맥에서 만든 오래된 파일은 날짜 번호를 1904-01-01 부터 센다
    const is1904 = ['1', 'true'].includes(byTag(workbook, 'workbookPr')[0]?.getAttribute('date1904'));
    return {table, is1904};
};

// 2026-1-5, 2026.01.05., 2026/1/5, 2026년 1월 5일, 20260105, 엑셀 날짜 번호를 2026-01-05 로 바꾼다. 모르는 모양은 그대로 보내 서버가 그 행을 알려 준다
export const toDateText = (value, is1904 = false) => {
    // 1904 방식의 날짜 번호는 1,462일 작다
    const serial = Number(value) + (is1904 ? 1462 : 0);
    if (Number.isInteger(serial) && serial > 20000 && serial < 80000) return new Date(Date.UTC(1899, 11, 30) + serial * 86400000).toISOString().slice(0, 10);

    const match = value.match(/^(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*[.일]?$/) ?? value.match(/^(\d{4})(\d{2})(\d{2})$/);
    return match ? `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}` : value;
};

// 표(행의 배열)를 {rows: 서버에 보낼 행, lineNumbers: 파일의 줄 번호}로. 첫 번째로 값이 있는 줄이 항목 이름이다
export const toImportRows = (table, is1904 = false) => {
    const lines = Array.from(table, (cells, index) => ({number: index + 1, cells: Array.from(cells ?? [], cell => String(cell ?? '').trim())}))
        .filter(line => line.cells.some(cell => cell !== ''));
    const header = (lines[0]?.cells ?? []).map(toHeaderKey);
    const columns = COLUMNS.map(([key, label]) => [key, header.indexOf(toHeaderKey(label))]);

    if (columns.some(([key, index]) => REQUIRED_KEYS.includes(key) && index < 0)) throw new Error('첫 줄의 항목 이름을 확인해 주세요. 양식을 내려받아 쓰면 돼요.');

    const body = lines.slice(1);
    if (body.length === 0) throw new Error('등록할 회원이 없어요. 둘째 줄부터 회원을 적어 주세요.');
    if (body.length > MEMBER_IMPORT_MAX_ROWS) throw new Error(`한 번에 ${MEMBER_IMPORT_MAX_ROWS}행까지 올릴 수 있어요. 파일을 나눠 주세요.`);

    return {
        rows: body.map(line => Object.fromEntries(columns
            .map(([key, index]) => [key, index < 0 ? '' : (line.cells[index] ?? '')])
            .filter(([, value]) => value !== '')
            .map(([key, value]) => [key, key === 'started_on' ? toDateText(value, is1904) : value]))),
        lineNumbers: body.map(line => line.number),
    };
};

export const readMemberImportFile = async file => {
    if (file.size > MAX_FILE_SIZE) throw new Error('파일이 너무 커요. 5MB 아래로 나눠 주세요.');

    const name = file.name.toLowerCase();
    if (!name.endsWith('.xlsx') && !name.endsWith('.csv')) throw new Error('.xlsx 또는 .csv 파일을 골라 주세요.');

    const isCsv = name.endsWith('.csv');
    let sheet;
    try {
        const buffer = await file.arrayBuffer();
        sheet = isCsv ? {table: parseCsv(decodeCsv(buffer)), is1904: false} : await readFirstSheet(buffer);
    } catch {
        throw new Error('파일을 읽지 못했어요. 암호가 걸려 있지 않은지 확인하거나 CSV 로 저장해 올려 주세요.');
    }
    if (isCsv) assertCsvWidth(sheet.table);
    return toImportRows(sheet.table, sheet.is1904);
};
