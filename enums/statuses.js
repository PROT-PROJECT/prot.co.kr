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

export const ConsultationStatus = {
    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED',
};

export const FormatConsultationStatus = {
    [ConsultationStatus.PENDING]: '미응답',
    [ConsultationStatus.ACCEPTED]: '수락',
    [ConsultationStatus.REJECTED]: '반려',
};

export const ConversationReportStatus = {
    PENDING: 'PENDING',
    HANDLED: 'HANDLED',
};

export const FormatConversationReportStatus = {
    [ConversationReportStatus.PENDING]: '처리 전',
    [ConversationReportStatus.HANDLED]: '처리 완료',
};

export const InquiryStatus = {
    PENDING: 'PENDING',
    ANSWERED: 'ANSWERED',
};

export const FormatInquiryStatus = {
    [InquiryStatus.PENDING]: '미응답',
    [InquiryStatus.ANSWERED]: '답변완료',
};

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

export const PaymentStatus = {
    PAID: 'PAID',
    REFUNDED: 'REFUNDED',
};

export const FormatPaymentStatus = {
    [PaymentStatus.PAID]: '완료',
    [PaymentStatus.REFUNDED]: '환불',
};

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

export const UserStatus = {
    ACTIVE: 'ACTIVE',
    EXPIRING: 'EXPIRING',
    EXPIRED: 'EXPIRED',
    DORMANT: 'DORMANT',
    NEW: 'NEW',
};

export const TrainerUserStatusValues = [UserStatus.ACTIVE, UserStatus.EXPIRING, UserStatus.EXPIRED, UserStatus.NEW];

export const FormatUserStatus = {
    [UserStatus.ACTIVE]: '이용중',
    [UserStatus.EXPIRING]: '만료 임박',
    [UserStatus.EXPIRED]: '만료',
    [UserStatus.DORMANT]: '휴면',
    [UserStatus.NEW]: '신규',
};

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
