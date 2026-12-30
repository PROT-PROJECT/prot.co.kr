// 관리자 회원, 트레이너 계정 상태. 정지된 채 탈퇴한 계정은 정지와 탈퇴에 모두 해당한다
// 백엔드 App\Enums\AccountStatus
export const AccountStatus = {
    ACTIVE: 'ACTIVE',
    SUSPENDED: 'SUSPENDED',
    WITHDRAWN: 'WITHDRAWN',
};

export const FormatAccountStatus = {
    [AccountStatus.ACTIVE]: '활동 중',
    [AccountStatus.SUSPENDED]: '정지',
    [AccountStatus.WITHDRAWN]: '탈퇴',
};

// 백엔드 App\Enums\CenterTrainerStatus
export const CenterTrainerStatus = {
    ACTIVE: 'ACTIVE',
    ON_LEAVE: 'ON_LEAVE',
    RESIGNED: 'RESIGNED',
};

export const FormatCenterTrainerStatus = {
    [CenterTrainerStatus.ACTIVE]: '활동중',
    [CenterTrainerStatus.ON_LEAVE]: '휴직',
    [CenterTrainerStatus.RESIGNED]: '퇴사',
};

// 상담 신청 상태. 미응답에서 수락이나 반려로 한 번만 바뀐다 (05 상태 흐름). 되돌리는 화면이 없어 관리자 수정만 바꾼다
// 백엔드 App\Enums\ConsultationStatus
export const ConsultationStatus = {
    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED',
    CANCELED: 'CANCELED',
};

export const FormatConsultationStatus = {
    [ConsultationStatus.PENDING]: '미응답',
    [ConsultationStatus.ACCEPTED]: '수락',
    [ConsultationStatus.REJECTED]: '반려',
    [ConsultationStatus.CANCELED]: '취소',
};

// 대화 신고의 처리 상태. 처리하기 전의 신고가 하나라도 있는 대화는 처리 전이다
// 백엔드 App\Enums\ConversationReportStatus
export const ConversationReportStatus = {
    PENDING: 'PENDING',
    HANDLED: 'HANDLED',
};

export const FormatConversationReportStatus = {
    [ConversationReportStatus.PENDING]: '처리 전',
    [ConversationReportStatus.HANDLED]: '처리 완료',
};

// 백엔드 App\Enums\InquiryStatus
export const InquiryStatus = {
    PENDING: 'PENDING',
    ANSWERED: 'ANSWERED',
};

export const FormatInquiryStatus = {
    [InquiryStatus.PENDING]: '미응답',
    [InquiryStatus.ANSWERED]: '답변완료',
};

// 백엔드 App\Enums\LessonStatus
export const LessonStatus = {
    SCHEDULED: 'SCHEDULED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELED: 'CANCELED',
};

export const FormatLessonStatus = {
    [LessonStatus.SCHEDULED]: '예정',
    [LessonStatus.IN_PROGRESS]: '진행 중',
    [LessonStatus.COMPLETED]: '완료',
    [LessonStatus.CANCELED]: '취소',
};

// 백엔드 App\Enums\NoticeStatus
export const NoticeStatus = {
    PUBLISHED: 'PUBLISHED',
    SCHEDULED: 'SCHEDULED',
    ENDED: 'ENDED',
    DRAFT: 'DRAFT',
};

export const FormatNoticeStatus = {
    [NoticeStatus.PUBLISHED]: '게시중',
    [NoticeStatus.SCHEDULED]: '예약',
    [NoticeStatus.ENDED]: '종료',
    [NoticeStatus.DRAFT]: '임시저장',
};

// 백엔드 App\Enums\PaymentStatus
export const PaymentStatus = {
    PAID: 'PAID',
    REFUNDED: 'REFUNDED',
};

export const FormatPaymentStatus = {
    [PaymentStatus.PAID]: '완료',
    [PaymentStatus.REFUNDED]: '환불',
};

// PT 예약 신청 상태. 대기에서 승인, 반려, 취소로 한 번만 바뀐다 (07 상태 흐름)
// 백엔드 App\Enums\PtBookingStatus
export const PtBookingStatus = {
    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED',
    CANCELED: 'CANCELED',
};

export const FormatPtBookingStatus = {
    [PtBookingStatus.PENDING]: '대기',
    [PtBookingStatus.ACCEPTED]: '승인',
    [PtBookingStatus.REJECTED]: '반려',
    [PtBookingStatus.CANCELED]: '취소',
};

// 센터가 프로티에 내는 월 이용요금 결제 상태 (대표 웹 요금 결제, 관리자 이용요금 결제). 결제 확인 중은 토스페이먼츠의 답을 받지 못해 결제됐는지 확인하는 결제다
// 백엔드 App\Enums\SubscriptionPaymentStatus
export const SubscriptionPaymentStatus = {
    CONFIRMING: 'CONFIRMING',
    PAID: 'PAID',
    FAILED: 'FAILED',
    REFUNDED: 'REFUNDED',
};

export const FormatSubscriptionPaymentStatus = {
    [SubscriptionPaymentStatus.CONFIRMING]: '결제 확인 중',
    [SubscriptionPaymentStatus.PAID]: '결제 완료',
    [SubscriptionPaymentStatus.FAILED]: '결제 실패',
    [SubscriptionPaymentStatus.REFUNDED]: '환불',
};

// 센터 구독(월 이용요금) 상태. 결제 없이 이용하는 센터(is_exempt)는 이 값과 상관없이 이용한다
// 백엔드 App\Enums\SubscriptionStatus
export const SubscriptionStatus = {
    PENDING: 'PENDING',
    ACTIVE: 'ACTIVE',
    PAST_DUE: 'PAST_DUE',
    CANCEL_RESERVED: 'CANCEL_RESERVED',
    ENDED: 'ENDED',
};

export const FormatSubscriptionStatus = {
    [SubscriptionStatus.PENDING]: '도입 대기',
    [SubscriptionStatus.ACTIVE]: '이용 중',
    [SubscriptionStatus.PAST_DUE]: '결제 실패',
    [SubscriptionStatus.CANCEL_RESERVED]: '해지 예정',
    [SubscriptionStatus.ENDED]: '이용 종료',
};

// 백엔드 App\Enums\UserStatus
export const UserStatus = {
    ACTIVE: 'ACTIVE',
    EXPIRING: 'EXPIRING',
    EXPIRED: 'EXPIRED',
    DORMANT: 'DORMANT',
    NEW: 'NEW',
};

// 트레이너 기준 회원 상태 (백엔드 UserStatus::getTrainerValues). 휴면은 트레이너 기준 상태가 아니다. 트레이너앱 회원 목록, 대표 트레이너 회원 리스트 칩 순서다
export const TrainerUserStatusValues = [UserStatus.ACTIVE, UserStatus.EXPIRING, UserStatus.EXPIRED, UserStatus.NEW];

export const FormatUserStatus = {
    [UserStatus.ACTIVE]: '이용중',
    [UserStatus.EXPIRING]: '만료 임박',
    [UserStatus.EXPIRED]: '만료',
    [UserStatus.DORMANT]: '휴면',
    [UserStatus.NEW]: '신규',
};

// 백엔드 App\Enums\WorkoutStatus (회원 홈 운동 카드 뱃지의 오늘 운동 상태)
export const WorkoutStatus = {
    BEFORE: 'BEFORE',
    IN_PROGRESS: 'IN_PROGRESS',
    ENDED: 'ENDED',
};

export const FormatWorkoutStatus = {
    [WorkoutStatus.BEFORE]: '운동 전',
    [WorkoutStatus.IN_PROGRESS]: '운동 중',
    [WorkoutStatus.ENDED]: '운동 완료',
};
