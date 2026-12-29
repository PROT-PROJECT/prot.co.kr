// 본인 휴대폰 번호 칸: 앞의 +82 표시를 보고 010 을 10 으로 넣거나, 자동 완성이 +82 10... 으로 채워도 010... 이 되게 한다
// 82 와 0 을 떼기 전에 11자리로 자르면 뒤 번호가 사라지므로 바꾼 뒤에 자른다. utils.js 는 node 로 바로 검사할 수 없어 따로 둔다
export const sanitizeMobileContact = (input) => String(input).replace(/[^0-9]/g, '').replace(/^(82)?0?1/, '01').slice(0, 11);
