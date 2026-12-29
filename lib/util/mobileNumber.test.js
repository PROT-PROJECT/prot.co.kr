// 실행: node lib/util/mobileNumber.test.js
import assert from "node:assert/strict";
import {sanitizeMobileContact} from "./mobileNumber.js";

for (const input of ['1012345678', '821012345678', '+821012345678', '+82 10-1234-5678', '+82 010-1234-5678', '010-1234-5678']) {
    assert.equal(sanitizeMobileContact(input), '01012345678', input);
}
assert.equal(sanitizeMobileContact('0111234567'), '0111234567');
assert.equal(sanitizeMobileContact(''), '');

// 한 글자씩 넣으면 마지막 글자에서 처음 11자리가 된다 (11자리가 되면 인증번호를 바로 보낸다)
let typed = '';
const lengths = [...'1012345678'].map((digit) => (typed = sanitizeMobileContact(typed + digit)).length);
assert.equal(typed, '01012345678');
assert.deepEqual(lengths, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);

// 지울 때 0 이 다시 채워져 갇히지 않는다
assert.equal(sanitizeMobileContact('0'), '0');
