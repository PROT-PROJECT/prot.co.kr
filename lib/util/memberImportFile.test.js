// 실행: node lib/util/memberImportFile.test.js
import assert from "node:assert/strict";
import {readMemberImportFile, toImportRows} from "./memberImportFile.js";

const read = (...lines) => readMemberImportFile(new File([lines.join('\r\n')], 'a.csv'));
const header = '이름,휴대폰 번호,시작일,PT 1회 금액';

await assert.rejects(read(header, '김,01012345678,2026-01-05,50,000'), /2번째 줄의 칸/);
// 금액이 마지막 칸이 아니면 밀려 넘친 칸이 빈 값이다
await assert.rejects(read(`${header},PT 상품 이름`, '김,01012345678,2026-01-05,50,000,'), /2번째 줄의 칸/);
assert.equal((await read(header, '김,01012345678,2026-01-05,"50,000"', '')).rows[0].pt_unit_price, '50,000');

// 2026-01-05 의 날짜 번호: 1900 방식 46027, 1904 방식 44565
const startedOn = (serial, is1904) => toImportRows([['이름', '휴대폰 번호', '시작일'], ['김', '01012345678', serial]], is1904).rows[0].started_on;
assert.equal(startedOn('46027'), '2026-01-05');
assert.equal(startedOn('44565', true), '2026-01-05');
