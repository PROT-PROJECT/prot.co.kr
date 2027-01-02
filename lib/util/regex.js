// 정규식 모음. 정규식 리터럴은 이 클래스에 정의해서 사용 (백엔드 App\Utils\Regex 와 같은 규칙을 유지)
export default class Regex {
    static USERNAME = /^(?=.*[a-z])(?=.*\d)[a-z\d]{8,16}$/;
    static PASSWORD = /^(?:(?=.*[a-z])(?=.*[A-Z])(?=.*\d)|(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_])|(?=.*[a-z])(?=.*\d)(?=.*[\W_])|(?=.*[A-Z])(?=.*\d)(?=.*[\W_])).{8,16}$/;
    // 이메일: HTML 표준의 input type="email" 규칙(valid e-mail address)에 도메인 점을 하나 이상 요구한다 (a@localhost 는 막는다)
    // 제출 버튼을 켜는 판정이 브라우저 검증보다 느슨하면 버튼은 켜지는데 눌러도 브라우저가 제출을 막는다 ('홍길동@example.com', 'a@b..com', 'a@-b.com')
    // 그래서 브라우저 규칙보다 느슨하지 않게 둔다. 실제로 받을 수 있는 주소인지는 보지 않는다
    static EMAIL = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    static URL = /^https?:\/\//;
    // 연락처: 숫자와 하이픈만 허용 (전송 값은 하이픈 제거)
    static CONTACT = /^[\d-]+$/;
    // 휴대폰: 숫자만 남긴 값이 10 ~ 11자리 (백엔드 Regex::MOBILE_RULE. 휴대폰 인증, 가입, 로그인)
    static MOBILE = /^\d{10,11}$/;
    // 전화: 숫자만 남긴 값이 8 ~ 11자리 (백엔드 Regex::PHONE_RULE. 대표 설정 헬스장 정보의 대표 전화 1588-1234, 02-1234-5678)
    static PHONE = /^\d{8,11}$/;
    // 년월 'YYYY-MM' (월 01 ~ 12). 체크인 달력 주소의 ?month= 를 확인한다 (백엔드 CheckInRequest 의 date_format:Y-m)
    static YEAR_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
    // 날짜 'YYYY-MM-DD'. 대표 상담 신청 캘린더 주소의 ?week= 를 확인한다 (없는 날짜는 utils.js 의 isDateText 가 거른다)
    static DATE = /^\d{4}-\d{2}-\d{2}$/;
    // 요일별 시간의 시작 HH:MM (00:00 ~ 23:59), 끝 HH:MM (00:01 ~ 24:00). 백엔드 Regex::HOUR_MINUTE, HOUR_MINUTE_END 와 같다 (대표 상담 시간 설정)
    static HOUR_MINUTE = /^([01]\d|2[0-3]):[0-5]\d$/;
    static HOUR_MINUTE_END = /^(?!00:00$)(([01]\d|2[0-3]):[0-5]\d|24:00)$/;
    // 한글 완성형 글자로만 된 이름 (김민수). utils.js 의 getGivenNameInitial 이 성을 뺄 이름인지 본다
    static HANGUL_NAME = /^[가-힣]+$/;
    static NON_DIGIT = /[^0-9]/g;
    static CONTACT_11_GROUPS = /(\d{3})(\d{4})(\d{4})/;
    static LOCAL_DATE_TEXT = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/;
}
