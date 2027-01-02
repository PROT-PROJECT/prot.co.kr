export const AdminAccessTarget = {
    INQUIRY: 'INQUIRY',
    CONVERSATION: 'CONVERSATION',
};

export const FormatAdminAccessTarget = {
    [AdminAccessTarget.INQUIRY]: '문의',
    [AdminAccessTarget.CONVERSATION]: '대화',
};

export const AdminAccessPurpose = {
    INQUIRY_REPLY: 'INQUIRY_REPLY',
    REPORT_ACTION: 'REPORT_ACTION',
    DISPUTE: 'DISPUTE',
};

export const FormatAdminAccessPurpose = {
    [AdminAccessPurpose.INQUIRY_REPLY]: '문의 답변',
    [AdminAccessPurpose.REPORT_ACTION]: '신고 사실 확인·피해 조치',
    [AdminAccessPurpose.DISPUTE]: '분쟁 처리',
};

// 원문 열람 신청 항목. 중요 원문(ORIGINAL)은 신고 대상 대화 구간의 본문이다
export const AdminAccessItem = {
    ORIGINAL: 'ORIGINAL',
    CONTACT: 'CONTACT',
    PHOTOS: 'PHOTOS',
};

export const FormatAdminAccessItem = {
    [AdminAccessItem.ORIGINAL]: '중요 원문',
    [AdminAccessItem.CONTACT]: '연락처',
    [AdminAccessItem.PHOTOS]: '첨부 원본',
};

export const AdminRole = {
    SUPER: 'SUPER',
    GENERAL: 'GENERAL',
    SETTLEMENT: 'SETTLEMENT',
};

export const FormatAdminRole = {
    [AdminRole.SUPER]: '최고 관리자',
    [AdminRole.GENERAL]: '일반 관리자',
    [AdminRole.SETTLEMENT]: '정산 담당자',
};

export const AvailabilityRepeat = {
    THIS_WEEK: 'THIS_WEEK',
    BIWEEKLY: 'BIWEEKLY',
    WEEKLY: 'WEEKLY',
};

export const FormatAvailabilityRepeat = {
    [AvailabilityRepeat.THIS_WEEK]: '이번 주만',
    [AvailabilityRepeat.BIWEEKLY]: '격주',
    [AvailabilityRepeat.WEEKLY]: '매주',
};

// 부위 (Routine.body_part, Exercise.part). 회원 일지 작성 대상 부위 칩과 운동추가 부위 칩이 보여 줄 값은 프론트가 고른다
// 백엔드 App\Enums\BodyPart
export const BodyPart = {
    LOWER: 'LOWER',
    UPPER: 'UPPER',
    CHEST: 'CHEST',
    BACK: 'BACK',
    SHOULDER: 'SHOULDER',
    CORE: 'CORE',
    FULL_BODY: 'FULL_BODY',
    CARDIO: 'CARDIO',
};

export const FormatBodyPart = {
    [BodyPart.LOWER]: '하체',
    [BodyPart.UPPER]: '상체',
    [BodyPart.CHEST]: '가슴',
    [BodyPart.BACK]: '등',
    [BodyPart.SHOULDER]: '어깨',
    [BodyPart.CORE]: '코어',
    [BodyPart.FULL_BODY]: '전신',
    [BodyPart.CARDIO]: '유산소',
};

// 백엔드 App\Enums\MemberTitle
export const MemberTitle = {
    STARTER: 'STARTER',
    HELLINI: 'HELLINI',
    NOVICE: 'NOVICE',
    INTERMEDIATE: 'INTERMEDIATE',
    ADVANCED: 'ADVANCED',
    MASTER: 'MASTER',
    HELLCHANG: 'HELLCHANG',
};

export const FormatMemberTitle = {
    [MemberTitle.STARTER]: '헬스 입문자',
    [MemberTitle.HELLINI]: '헬린이',
    [MemberTitle.NOVICE]: '헬스 초보자',
    [MemberTitle.INTERMEDIATE]: '헬스 중급자',
    [MemberTitle.ADVANCED]: '헬스 상급자',
    [MemberTitle.MASTER]: '헬스 고수',
    [MemberTitle.HELLCHANG]: '헬창',
};

export const CouponTarget = {
    ALL: 'ALL',
    PT: 'PT',
    PRODUCT: 'PRODUCT',
};

export const FormatCouponTarget = {
    [CouponTarget.ALL]: '전체 상품',
    [CouponTarget.PT]: 'PT 상품',
    [CouponTarget.PRODUCT]: '특정 상품',
};

export const UserCouponStatus = {
    AVAILABLE: 'AVAILABLE',
    USED: 'USED',
    EXPIRED: 'EXPIRED',
    REVOKED: 'REVOKED',
};

export const FormatUserCouponStatus = {
    [UserCouponStatus.AVAILABLE]: '사용 가능',
    [UserCouponStatus.USED]: '사용 완료',
    [UserCouponStatus.EXPIRED]: '만료',
    [UserCouponStatus.REVOKED]: '회수',
};

// 운동 기록의 운동 부위, 유형 (Figma 수정본 운동 기록 · 부위·유형 선택 860:17030). 운동을 끝낼 때 하나 이상 고른다. 순서는 Figma 목록 순서다
// 백엔드 App\Enums\WorkoutType
export const WorkoutType = {
    LOWER: 'LOWER',
    UPPER: 'UPPER',
    SHOULDER: 'SHOULDER',
    CARDIO: 'CARDIO',
    CORE: 'CORE',
    STRETCHING: 'STRETCHING',
};

export const FormatWorkoutType = {
    [WorkoutType.LOWER]: '하체',
    [WorkoutType.UPPER]: '상체',
    [WorkoutType.SHOULDER]: '어깨',
    [WorkoutType.CARDIO]: '유산소',
    [WorkoutType.CORE]: '코어',
    [WorkoutType.STRETCHING]: '스트레칭',
};

export const FormatWorkoutTypeRange = {
    [WorkoutType.LOWER]: '다리 · 엉덩이',
    [WorkoutType.UPPER]: '가슴 · 등 · 팔',
    [WorkoutType.SHOULDER]: '어깨 근력',
    [WorkoutType.CARDIO]: '심폐 지구력',
    [WorkoutType.CORE]: '복부 · 몸통',
    [WorkoutType.STRETCHING]: '유연성 · 회복',
};

// 백엔드 App\Enums\CenterHourType
export const CenterHourType = {
    OPERATION: 'OPERATION',
    CONSULTATION: 'CONSULTATION',
};

export const FormatCenterHourType = {
    [CenterHourType.OPERATION]: '운영 시간',
    [CenterHourType.CONSULTATION]: '상담 시간',
};

// 체크인 입장 방식. 비콘이 있는 센터는 앱이 감지한 센터 비콘(BEACON), 비콘이 없는 센터는 센터 체크인 QR(QR) 로 입장한다 (사용자 지시 11-30, 12-11)
// 백엔드 App\Enums\CheckInMethod
export const CheckInMethod = {
    BEACON: 'BEACON',
    QR: 'QR',
};

export const FormatCheckInMethod = {
    [CheckInMethod.BEACON]: '비콘',
    [CheckInMethod.QR]: 'QR',
};

export const ClientPlatform = {
    IOS: 'IOS',
    ANDROID: 'ANDROID',
    WEB: 'WEB',
};

export const FormatClientPlatform = {
    [ClientPlatform.IOS]: 'iOS 앱',
    [ClientPlatform.ANDROID]: 'Android 앱',
    [ClientPlatform.WEB]: '웹',
};

export const ConsentDocument = {
    USER_TERMS: 'USER_TERMS',
    TRAINER_TERMS: 'TRAINER_TERMS',
    TRAINER_PROFILE: 'TRAINER_PROFILE',
    TRAINER_GENDER: 'TRAINER_GENDER',
    MARKETING: 'MARKETING',
    CENTER_THIRD_PARTY: 'CENTER_THIRD_PARTY',
    LOCATION_TERMS: 'LOCATION_TERMS',
};

export const FormatConsentDocument = {
    [ConsentDocument.USER_TERMS]: '회원 서비스 이용약관',
    [ConsentDocument.TRAINER_TERMS]: '트레이너 서비스 이용약관',
    [ConsentDocument.TRAINER_PROFILE]: '트레이너 프로필 공개 및 개인정보 제공',
    [ConsentDocument.TRAINER_GENDER]: '트레이너 성별 수집·이용 및 공개',
    [ConsentDocument.MARKETING]: '선택 마케팅 정보 수신',
    [ConsentDocument.CENTER_THIRD_PARTY]: '센터 개인정보 제3자 제공',
    [ConsentDocument.LOCATION_TERMS]: '위치기반서비스 이용약관',
    PT_CANCEL_RULE: 'PT 취소 규정 변경 동의',
    PT_HEALTH: 'PT 건강정보 수집·이용',
};

export const ConsultationPurpose = {
    MEMBERSHIP: 'MEMBERSHIP',
    PT: 'PT',
};

export const FormatConsultationPurpose = {
    [ConsultationPurpose.MEMBERSHIP]: '회원권 등록',
    [ConsultationPurpose.PT]: 'PT 등록',
};

// 회원 신청 내역, 상담 상세의 목적 이름 (Figma 'PT 상담')
export const ConsultationPurposeCounselLabel = {
    [ConsultationPurpose.MEMBERSHIP]: '회원권 상담',
    [ConsultationPurpose.PT]: 'PT 상담',
};

export const ConversationType = {
    USER_TRAINER: 'USER_TRAINER',
    OWNER_USER: 'OWNER_USER',
    OWNER_TRAINER: 'OWNER_TRAINER',
};

export const FormatConversationType = {
    [ConversationType.USER_TRAINER]: '회원과 트레이너',
    [ConversationType.OWNER_USER]: '대표와 회원',
    [ConversationType.OWNER_TRAINER]: '대표와 트레이너',
};

export const DeviceOs = {
    IOS: 'IOS',
    ANDROID: 'ANDROID',
    OTHER: 'OTHER',
};

export const FormatDeviceOs = {
    [DeviceOs.IOS]: 'iOS',
    [DeviceOs.ANDROID]: 'Android',
    [DeviceOs.OTHER]: '기타',
};

export const Gender = {
    MALE: 'MALE',
    FEMALE: 'FEMALE',
};

export const FormatGender = {
    [Gender.MALE]: '남',
    [Gender.FEMALE]: '여',
};

// 문의 유형 (회원 문의/건의 유형 칩, 문의내역 카드, 대표 문의 패널). 문구는 화면 문구 그대로다 (14)
// 백엔드 App\Enums\InquiryType
export const InquiryType = {
    FACILITY: 'FACILITY',
    HYGIENE: 'HYGIENE',
    PROGRAM: 'PROGRAM',
    MEMBERSHIP: 'MEMBERSHIP',
    SUGGESTION: 'SUGGESTION',
    ETC: 'ETC',
};

export const FormatInquiryType = {
    [InquiryType.FACILITY]: '시설 · 장비',
    [InquiryType.HYGIENE]: '청결 · 위생',
    [InquiryType.PROGRAM]: '수업 · 프로그램',
    [InquiryType.MEMBERSHIP]: '회원권 · 결제',
    [InquiryType.SUGGESTION]: '건의사항',
    [InquiryType.ETC]: '기타',
};

// 메시지 종류. 문구는 목록의 마지막 메시지와 메시지 푸시 내용이 글이 아닐 때 쓴다
// 백엔드 App\Enums\MessageType
export const MessageType = {
    TEXT: 'TEXT',
    PHOTO: 'PHOTO',
    FILE: 'FILE',
    LESSON_ENDED: 'LESSON_ENDED',
    JOURNAL_ARRIVED: 'JOURNAL_ARRIVED',
};

export const FormatMessageType = {
    [MessageType.TEXT]: '메시지',
    [MessageType.PHOTO]: '사진',
    [MessageType.FILE]: '파일',
    [MessageType.LESSON_ENDED]: 'PT 수업이 끝났어요',
    [MessageType.JOURNAL_ARRIVED]: '수업일지가 도착했어요',
};

// 트레이너앱에서 본 수업 안내 카드 문구. 트레이너가 보낸 쪽이라 회원앱 카드 제목 대신 보냈다는 안내다 (대화 가운데 안내, 메시지 목록 마지막 메시지. 정해야할것 트레이너-15)
export const FormatTrainerLessonNoticeType = {
    [MessageType.LESSON_ENDED]: '수업 종료 알림을 회원에게 보냈어요',
    [MessageType.JOURNAL_ARRIVED]: '수업일지를 회원에게 보냈어요',
};

// 수업 만족도 응답 (회원앱 수업 만족도 [좋아요], [아쉬워요])
// 백엔드 App\Enums\LessonSatisfaction
export const LessonSatisfaction = {
    LIKE: 'LIKE',
    DISLIKE: 'DISLIKE',
};

export const FormatLessonSatisfaction = {
    [LessonSatisfaction.LIKE]: '좋아요',
    [LessonSatisfaction.DISLIKE]: '아쉬워요',
};

// 지난 수업 기록 목록의 상태 (트레이너앱 Figma 수정본 1005:7633 행 오른쪽 글자)
// 백엔드 App\Enums\LessonRecordStatus
export const LessonRecordStatus = {
    UNCONFIRMED: 'UNCONFIRMED',
    UNWRITTEN: 'UNWRITTEN',
    DRAFTED: 'DRAFTED',
};

export const FormatLessonRecordStatus = {
    [LessonRecordStatus.UNCONFIRMED]: '진행 확인 필요',
    [LessonRecordStatus.UNWRITTEN]: '일지 미작성',
    [LessonRecordStatus.DRAFTED]: '임시저장',
};

// 백엔드 App\Enums\NoticeAudience
export const NoticeAudience = {
    ALL: 'ALL',
    PT: 'PT',
    MEMBERSHIP: 'MEMBERSHIP',
    TRAINER: 'TRAINER',
};

export const FormatNoticeAudience = {
    [NoticeAudience.ALL]: '전체 회원',
    [NoticeAudience.PT]: 'PT 회원만',
    [NoticeAudience.MEMBERSHIP]: '정기권 회원만',
    [NoticeAudience.TRAINER]: '트레이너',
};

// 소식 분류 (13). 소식 탭, 대표 분류 칩과 분류 탭, 알림 칩 문구다. 행과 상세 뱃지의 짧은 문구 "공지" 는 프론트 뱃지 문구다
// 백엔드 App\Enums\NoticeType
export const NoticeType = {
    NOTICE: 'NOTICE',
    EVENT: 'EVENT',
};

export const FormatNoticeType = {
    [NoticeType.NOTICE]: '공지사항',
    [NoticeType.EVENT]: '이벤트',
};

// 알림 화면 분류 칩. 칩 "전체" 는 값이 아니라 category 를 보내지 않는 것이다
// 백엔드 App\Enums\NotificationCategory
export const NotificationCategory = {
    PT: 'PT',
    NOTICE: 'NOTICE',
    EVENT: 'EVENT',
};

export const FormatNotificationCategory = {
    [NotificationCategory.PT]: 'PT·예약',
    [NotificationCategory.NOTICE]: '공지사항',
    [NotificationCategory.EVENT]: '이벤트',
};

// 알림설정 화면 항목. 트레이너앱 MESSAGE 도 화면 문구가 "트레이너 메시지" 라 문구는 하나다
// 백엔드 App\Enums\NotificationSettingType
export const NotificationSettingType = {
    PUSH: 'PUSH',
    NEWS: 'NEWS',
    PROMOTION: 'PROMOTION',
    MESSAGE: 'MESSAGE',
    ATTENDANCE: 'ATTENDANCE',
    PT_REQUEST_RESULT: 'PT_REQUEST_RESULT',
    PT_BOOKING: 'PT_BOOKING',
};

export const FormatNotificationSettingType = {
    [NotificationSettingType.PUSH]: '푸시 알림 허용',
    [NotificationSettingType.NEWS]: '소식 · 공지',
    [NotificationSettingType.PROMOTION]: '광고 알림',
    [NotificationSettingType.MESSAGE]: '트레이너 메시지',
    [NotificationSettingType.ATTENDANCE]: '출석 알림',
    [NotificationSettingType.PT_REQUEST_RESULT]: 'PT 신청 결과',
    [NotificationSettingType.PT_BOOKING]: 'PT 예약 알림',
};

// 백엔드 App\Enums\NotificationType
export const NotificationType = {
    LESSON_REMINDER: 'LESSON_REMINDER',
    LESSON_ENDED: 'LESSON_ENDED',
    JOURNAL_WRITTEN: 'JOURNAL_WRITTEN',
    JOURNAL_MISSING: 'JOURNAL_MISSING',
    PT_BOOKING_REQUESTED: 'PT_BOOKING_REQUESTED',
    PT_BOOKING_CANCELED: 'PT_BOOKING_CANCELED',
    PT_BOOKING_RESCHEDULED: 'PT_BOOKING_RESCHEDULED',
    PT_BOOKING_ACCEPTED: 'PT_BOOKING_ACCEPTED',
    PT_BOOKING_REJECTED: 'PT_BOOKING_REJECTED',
    AVAILABILITY_CHANGED: 'AVAILABILITY_CHANGED',
    CONSULTATION_ACCEPTED: 'CONSULTATION_ACCEPTED',
    CONSULTATION_REJECTED: 'CONSULTATION_REJECTED',
    USER_ASSIGNED: 'USER_ASSIGNED',
    NOTICE_PUBLISHED: 'NOTICE_PUBLISHED',
    EVENT_PUBLISHED: 'EVENT_PUBLISHED',
    CHECK_IN: 'CHECK_IN',
    MESSAGE_RECEIVED: 'MESSAGE_RECEIVED',
    REVIEW_CREATED: 'REVIEW_CREATED',
    SATISFACTION_RECEIVED: 'SATISFACTION_RECEIVED',
    INQUIRY_ANSWERED: 'INQUIRY_ANSWERED',
    ROUTINE_REMINDER: 'ROUTINE_REMINDER',
    CENTER_USAGE: 'CENTER_USAGE',
    PT_CANCEL_RULE_CHANGED: 'PT_CANCEL_RULE_CHANGED',
    LESSON_CONFIRM_REQUESTED: 'LESSON_CONFIRM_REQUESTED',
    LESSON_CONFIRM_DISPUTED: 'LESSON_CONFIRM_DISPUTED',
    LESSON_NO_SHOW: 'LESSON_NO_SHOW',
    LESSON_RESTORED: 'LESSON_RESTORED',
    OWNER_LESSON_DISPUTED: 'OWNER_LESSON_DISPUTED',
    OWNER_LESSON_RESTORED: 'OWNER_LESSON_RESTORED',
    POINT_EXPIRING: 'POINT_EXPIRING',
    COUPON_EXPIRING: 'COUPON_EXPIRING',
    REPORT_RESULT: 'REPORT_RESULT',
};

export const FormatNotificationType = {
    [NotificationType.LESSON_REMINDER]: '수업 30분 전',
    [NotificationType.LESSON_ENDED]: 'PT 수업 종료',
    [NotificationType.JOURNAL_WRITTEN]: '수업일지 도착',
    [NotificationType.JOURNAL_MISSING]: '수업일지 미작성',
    [NotificationType.PT_BOOKING_REQUESTED]: 'PT 예약 신청',
    [NotificationType.PT_BOOKING_CANCELED]: 'PT 예약 취소',
    [NotificationType.PT_BOOKING_RESCHEDULED]: 'PT 예약 변경',
    [NotificationType.PT_BOOKING_ACCEPTED]: 'PT 예약 승인',
    [NotificationType.PT_BOOKING_REJECTED]: 'PT 예약 반려',
    [NotificationType.AVAILABILITY_CHANGED]: '가능시간 변경',
    [NotificationType.CONSULTATION_ACCEPTED]: '상담 수락',
    [NotificationType.CONSULTATION_REJECTED]: '상담 반려',
    [NotificationType.USER_ASSIGNED]: '담당 회원 등록',
    [NotificationType.NOTICE_PUBLISHED]: '공지 등록',
    [NotificationType.EVENT_PUBLISHED]: '이벤트 등록',
    [NotificationType.CHECK_IN]: '회원 체크인',
    [NotificationType.MESSAGE_RECEIVED]: '메시지',
    [NotificationType.REVIEW_CREATED]: '후기 등록',
    [NotificationType.SATISFACTION_RECEIVED]: '수업 만족도 응답',
    [NotificationType.INQUIRY_ANSWERED]: '문의 답변',
    [NotificationType.ROUTINE_REMINDER]: '루틴 시작 알림',
    [NotificationType.CENTER_USAGE]: '헬스장 이용 안내',
    [NotificationType.PT_CANCEL_RULE_CHANGED]: 'PT 취소 규정 변경',
    [NotificationType.LESSON_CONFIRM_REQUESTED]: '수업 확인 요청',
    [NotificationType.LESSON_CONFIRM_DISPUTED]: '수업 확인 보류',
    [NotificationType.LESSON_NO_SHOW]: '노쇼 처리',
    [NotificationType.LESSON_RESTORED]: '회차 복구',
    [NotificationType.OWNER_LESSON_DISPUTED]: '수업 확인',
    [NotificationType.OWNER_LESSON_RESTORED]: '회차 복구',
    [NotificationType.POINT_EXPIRING]: '포인트 소멸 예정',
    [NotificationType.COUPON_EXPIRING]: '쿠폰 만료 예정',
    [NotificationType.REPORT_RESULT]: '신고 처리 결과',
};

// 백엔드 App\Enums\PaymentMethod
export const PaymentMethod = {
    CARD: 'CARD',
    CASH: 'CASH',
    TRANSFER: 'TRANSFER',
    EASY_PAY: 'EASY_PAY',
};

export const FormatPaymentMethod = {
    [PaymentMethod.CARD]: '카드',
    [PaymentMethod.CASH]: '현금',
    [PaymentMethod.TRANSFER]: '계좌이체',
    [PaymentMethod.EASY_PAY]: '간편결제',
};

export const PtCancelPolicy = {
    PREVIOUS_DAY: 'PREVIOUS_DAY',
    HOURS_BEFORE: 'HOURS_BEFORE',
    BEFORE_START: 'BEFORE_START',
};

export const FormatPtCancelPolicy = {
    [PtCancelPolicy.PREVIOUS_DAY]: '수업 전날 오후 11시 59분까지',
    [PtCancelPolicy.HOURS_BEFORE]: '수업 시작 N시간 전까지',
    [PtCancelPolicy.BEFORE_START]: '수업 시작 전까지',
};

export const PtProductType = {
    NORMAL: 'NORMAL',
    TRIAL: 'TRIAL',
};

export const FormatPtProductType = {
    [PtProductType.NORMAL]: '일반',
    [PtProductType.TRIAL]: '무료 체험',
};

// PT 예약 신청의 운동 목적. 트레이너 전문분야 칩(06)과 값이 달라 따로 둔다
// 백엔드 App\Enums\PtPurpose
export const PtPurpose = {
    BASIC_FITNESS: 'BASIC_FITNESS',
    DIET: 'DIET',
    BULK_UP: 'BULK_UP',
    EXERCISE_LEARNING: 'EXERCISE_LEARNING',
    BODY_PROFILE: 'BODY_PROFILE',
    REHAB: 'REHAB',
};

export const FormatPtPurpose = {
    [PtPurpose.BASIC_FITNESS]: '기초 체력',
    [PtPurpose.DIET]: '다이어트',
    [PtPurpose.BULK_UP]: '벌크업',
    [PtPurpose.EXERCISE_LEARNING]: '운동 방법 학습',
    [PtPurpose.BODY_PROFILE]: '바디프로필',
    [PtPurpose.REHAB]: '재활운동',
};

export const SatisfactionKeyword = {
    KIND: 'KIND',
    PROFESSIONAL: 'PROFESSIONAL',
    CLEAR_EXPLANATION: 'CLEAR_EXPLANATION',
    POSTURE_CARE: 'POSTURE_CARE',
    FITS_MY_LEVEL: 'FITS_MY_LEVEL',
};

export const FormatSatisfactionKeyword = {
    [SatisfactionKeyword.KIND]: '친절해요',
    [SatisfactionKeyword.PROFESSIONAL]: '전문성이 느껴져요',
    [SatisfactionKeyword.CLEAR_EXPLANATION]: '설명이 이해하기 쉬워요',
    [SatisfactionKeyword.POSTURE_CARE]: '자세를 꼼꼼히 봐줘요',
    [SatisfactionKeyword.FITS_MY_LEVEL]: '내 수준에 맞춰줘요',
};

// 백엔드 App\Enums\RoutineDifficulty
export const RoutineDifficulty = {
    BEGINNER: 'BEGINNER',
    NOVICE: 'NOVICE',
    INTERMEDIATE: 'INTERMEDIATE',
    ADVANCED: 'ADVANCED',
};

export const FormatRoutineDifficulty = {
    [RoutineDifficulty.BEGINNER]: '입문',
    [RoutineDifficulty.NOVICE]: '초급',
    [RoutineDifficulty.INTERMEDIATE]: '중급',
    [RoutineDifficulty.ADVANCED]: '상급',
};

// 백엔드 App\Enums\RoutineSetType
export const RoutineSetType = {
    WARMUP: 'WARMUP',
    MAIN: 'MAIN',
};

export const FormatRoutineSetType = {
    [RoutineSetType.WARMUP]: '준비',
    [RoutineSetType.MAIN]: '본세트',
};

// 센터 구독(월 이용요금)이 끝난 이유. 이용이 끝난 센터에만 있다
// 백엔드 App\Enums\SubscriptionEndReason
export const SubscriptionEndReason = {
    CANCELED: 'CANCELED',
    PAYMENT_FAILED: 'PAYMENT_FAILED',
};

export const FormatSubscriptionEndReason = {
    [SubscriptionEndReason.CANCELED]: '해지',
    [SubscriptionEndReason.PAYMENT_FAILED]: '결제 실패',
};

// 트레이너 전문분야 (검색필터 전문분야, 트레이너 전체 탐색 분야 칩, 트레이너 카드). 예약 운동 목적(PtPurpose)과 값이 달라 따로 둔다 (정해야할것 06-1)
// 백엔드 App\Enums\TrainerSpecialty
export const TrainerSpecialty = {
    CROSSFIT: 'CROSSFIT',
    BODY_PROFILE: 'BODY_PROFILE',
    DIET: 'DIET',
    REHAB: 'REHAB',
    STRETCHING_YOGA: 'STRETCHING_YOGA',
};

export const FormatTrainerSpecialty = {
    [TrainerSpecialty.CROSSFIT]: '크로스핏',
    [TrainerSpecialty.BODY_PROFILE]: '바디프로필',
    [TrainerSpecialty.DIET]: '다이어트',
    [TrainerSpecialty.REHAB]: '재활',
    [TrainerSpecialty.STRETCHING_YOGA]: '스트레칭/요가',
};

// 회원앱 분야 칩과 검색필터에 두는 분야 (Figma 1:7887 순서). 크로스핏, 스트레칭/요가는 회원앱에서 뺀다 (사용자 지시 12-22)
export const MemberTrainerSpecialties = [TrainerSpecialty.DIET, TrainerSpecialty.REHAB, TrainerSpecialty.BODY_PROFILE];

export const TrainerUserSource = {
    CODE: 'CODE',
    TICKET: 'TICKET',
};

export const FormatTrainerUserSource = {
    [TrainerUserSource.CODE]: '트레이너 코드',
    [TrainerUserSource.TICKET]: 'PT 이용권',
};

// 백엔드 App\Enums\Weekday
export const Weekday = {
    MON: 'MON',
    TUE: 'TUE',
    WED: 'WED',
    THU: 'THU',
    FRI: 'FRI',
    SAT: 'SAT',
    SUN: 'SUN',
    HOLIDAY: 'HOLIDAY',
};

// 공휴일을 뺀 월 ~ 일 (백엔드 Weekday::getDays). 트레이너 가능시간 요일, 회원 일지 반복 요일 칩 순서다
export const WeekdayDays = [Weekday.MON, Weekday.TUE, Weekday.WED, Weekday.THU, Weekday.FRI, Weekday.SAT, Weekday.SUN];

export const FormatWeekday = {
    [Weekday.MON]: '월요일',
    [Weekday.TUE]: '화요일',
    [Weekday.WED]: '수요일',
    [Weekday.THU]: '목요일',
    [Weekday.FRI]: '금요일',
    [Weekday.SAT]: '토요일',
    [Weekday.SUN]: '일요일',
    [Weekday.HOLIDAY]: '공휴일',
};

// 백엔드 App\Enums\ConversationReportReason
export const ConversationReportReason = {
    ABUSE: 'ABUSE',
    SEXUAL: 'SEXUAL',
    SPAM: 'SPAM',
    FRAUD: 'FRAUD',
    ETC: 'ETC',
};

export const FormatConversationReportReason = {
    [ConversationReportReason.ABUSE]: '욕설이나 비방을 해요',
    [ConversationReportReason.SEXUAL]: '성적인 내용을 보내요',
    [ConversationReportReason.SPAM]: '광고나 같은 내용을 반복해서 보내요',
    [ConversationReportReason.FRAUD]: '사기나 개인정보 요구가 의심돼요',
    [ConversationReportReason.ETC]: '기타',
};

// 서버 ConversationReport::URGENT_REASONS 와 같다. 접수 안내 문구가 유형에 맞게 갈린다
export const isUrgentReportReason = (reason) => reason === ConversationReportReason.SEXUAL || reason === ConversationReportReason.FRAUD;
export const getReportReceivedText = (reason) => isUrgentReportReason(reason)
    ? '긴급 신고로 접수해 일반 신고보다 먼저 확인해요.'
    : '일반 신고는 영업일 기준 24시간 이내에 먼저 확인해요.';

export const WithdrawReason = {
    UNSUPPORTED_GYM: 'UNSUPPORTED_GYM',
    PRICE: 'PRICE',
    APP_ERROR: 'APP_ERROR',
    SLOW_ANSWER: 'SLOW_ANSWER',
    PAYMENT: 'PAYMENT',
    ETC: 'ETC',
};

// 트레이너 탈퇴 사유 (서버 TrainerWithdrawReason). 적힌 순서가 화면 순서다
export const FormatTrainerWithdrawReason = {
    RARELY_USED: '이용 빈도가 줄었어요',
    INCONVENIENT: '서비스가 불편해요',
    MISSING_FEATURE: '필요한 기능이 부족해요',
    PRIVACY: '개인정보가 걱정돼요',
    ETC: '기타',
};

export const FormatWithdrawReason = {
    [WithdrawReason.UNSUPPORTED_GYM]: '제 주변 헬스장에서 지원하지 않아요',
    [WithdrawReason.PRICE]: 'PT 가격이 달라요',
    [WithdrawReason.APP_ERROR]: '앱 오류가 많아요',
    [WithdrawReason.SLOW_ANSWER]: '문의/답변이 너무 오래 걸려요',
    [WithdrawReason.PAYMENT]: '결제가 불편해요',
    [WithdrawReason.ETC]: '기타',
};

export const FormatPauseStatus = {
    PENDING: '승인 대기',
    APPROVED: '승인',
    REJECTED: '거절',
};
