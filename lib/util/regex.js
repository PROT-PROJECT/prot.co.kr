export default class Regex {
    static USERNAME = /^(?=.*[a-z])(?=.*\d)[a-z\d]{8,16}$/;
    static PASSWORD = /^(?:(?=.*[a-z])(?=.*[A-Z])(?=.*\d)|(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_])|(?=.*[a-z])(?=.*\d)(?=.*[\W_])|(?=.*[A-Z])(?=.*\d)(?=.*[\W_])).{8,16}$/;
    static EMAIL = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    static URL = /^https?:\/\//;
    static CONTACT = /^[\d-]+$/;
    static MOBILE = /^\d{10,11}$/;
    static PHONE = /^\d{8,11}$/;
    static YEAR_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
    static DATE = /^\d{4}-\d{2}-\d{2}$/;
    static HOUR_MINUTE = /^([01]\d|2[0-3]):[0-5]\d$/;
    static HOUR_MINUTE_END = /^(?!00:00$)(([01]\d|2[0-3]):[0-5]\d|24:00)$/;
    static HANGUL_NAME = /^[가-힣]+$/;
    static NON_DIGIT = /[^0-9]/g;
    static CONTACT_11_GROUPS = /(\d{3})(\d{4})(\d{4})/;
    static LOCAL_DATE_TEXT = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/;
}
