export const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

export const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

// 글자 색. 다크 시안은 secondary, tertiary 모두 text/secondary 다
export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 붉은 강조 글자 (시작 가이드 카드의 진행 수, 칸의 완료, 가이드 다시 보기와 코치마크 단계 수). 다크 시안은 text/primary 다
export const brandTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

// 주소의 #id 로 스크롤해 오는 카드의 위 여백 (시작 가이드 칸의 #check-in-beacon, #toss-payments). 머리줄(OwnerTopBar 64px)에 가려지지 않게 그 아래 24px 에 멈춘다
// 코치마크는 머리줄 아래 끝을 직접 재서 스크롤해서 이 여백을 쓰지 않는다 (OwnerGuideTour)
export const scrollTargetClassName = 'scroll-mt-[88px]';

// 옅은 테두리, 구분선 색 (밝은 시안 #0f172a 7%, 다크 시안 border/default). 두께와 방향은 쓰는 쪽이 정한다
export const borderColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

// 흰 바탕 (다크 시안 surface/elevated)
export const surfaceClassName = 'bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// PROT / Card 18px (목록 카드, 대시보드 카드). 다크 시안은 그림자가 없다
export const cardClassName = `rounded-[var(--prot-shared-cornerradius-18,18px)] border drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${borderColorClassName} ${surfaceClassName}`;

// PROT / Card 18px 중 다크 시안이 PROT/Dark/Glass/Surface(위쪽 안쪽 흰 5% 1px 선과 더 진한 그림자)인 카드 (대시보드 KPI, 숫자 카드, 센터 미리보기)
export const glassCardClassName = `rounded-[var(--prot-shared-cornerradius-18,18px)] border drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] ${borderColorClassName} ${surfaceClassName}`;

// 센터 설정 화면의 PROT / Card (헬스장 정보 기본 정보, 운영 시간 카드와 헬스장 상품 정기 회원권 카드)
// Figma 가 1.717배로 그려 모서리 30.902px, 테두리 1.717px 이다. 다크 시안은 그림자가 없다
export const settingsCardClassName = `rounded-[var(--prot-shared-cornerradius-30-90218734741211,30.902px)] border-[1.717px] drop-shadow-[0px_1.717px_1.717px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${borderColorClassName} ${surfaceClassName}`;

// 띄운 화면(가운데 모달, 오른쪽 패널) 제목. 밝은 시안은 검정(#000), 다크 시안은 text/primary 다
export const dialogTitleClassName = 'font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-supporting-000000)] dark:text-[color:var(--prot-dark-text-primary)]';

// PROT / Controls (Size=Medium) 버튼 틀. 설정 탭 줄(SettingsHeader)과 화면 모드 카드(SettingsThemeModeCard)가 같이 쓴다
// Figma 수정본은 고른 버튼(Primary Medium) 글자가 Label SemiBold(14px), 고르지 않은 버튼(Secondary Medium) 글자가 Label small SemiBold(12px)다 (네 시안 모두, 12-10 대조)
// 글자 크기가 달라도 버튼 폭이 바뀌지 않게 Figma 폭(106.063px)으로 두고 글자를 가운데에 둔다 (고정 문구)
export const controlClassName = 'flex h-[40.018px] w-[106.063px] flex-none items-center justify-center rounded-[171.679px] border-[1.717px] text-center font-semibold whitespace-nowrap';

// PROT / Controls (Kind=Primary). 고른 버튼이다. 다크 시안은 그림자가 없다
export const selectedControlClassName = `${labelClassName} border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`;

// PROT / Controls (Kind=Secondary). 고르지 않은 버튼이다
export const defaultControlClassName = `${labelSmallClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]`;

// 테두리 버튼 (PROT / Controls Kind=Preview, Secondary). 설정 헬스장 정보 아래 버튼 줄과 주소 검색, 지점 추가 모달의 주소 검색이 같이 쓴다
// 크기와 글자 크기는 버튼마다 준다 (수정본은 미리보기, 주소 검색 14px, 변경 취소 12px)
export const outlineButtonClassName = `flex flex-none cursor-pointer items-center justify-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap disabled:cursor-default dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

// 주소 칸 옆 주소 검색 버튼 (설정 헬스장 정보, 지점 추가 모달)
export const addressSearchButtonClassName = `h-[44.018px] w-[73.513px] rounded-[13.734px] ${outlineButtonClassName} ${labelClassName} ${primaryTextClassName}`;

// 설정 화면 아래 카드(체크인 QR, 화면 모드)의 제목과 안내 문구. Figma 에 없는 카드라 두 카드가 같은 글자 모양을 쓴다
export const settingsCardTitleClassName = `font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`;

export const settingsCardDescriptionClassName = `font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`;

export const settingsCardButtonClassName = `flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] border px-[16px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

export const selectedTabClassName = `drop-shadow-[0px_1px_1px_rgba(23,23,23,0.06)] dark:drop-shadow-none ${surfaceClassName} ${primaryTextClassName}`;

// 표 상태 뱃지(OwnerDotBadge)의 높이, 여백과 점 자리. 회원 관리, 결제 내역 상태 칸이 같이 쓴다 (트레이너 관리는 높이 24px 에 가운데 정렬이라 따로 둔다)
// Figma 는 글자 오른쪽 여백(회원 6.26px, 결제 5.61px)이 왼쪽(8px)보다 좁아 글자가 뱃지 끝에 붙어보여서 양옆 8px 로 둔다 (사용자 지시 12-01)
export const tableDotBadgeClassName = 'h-[19.33px] w-fit items-start px-[8px]';
export const tableDotBadgeDotClassName = 'mt-[7.17px]';

// 점이 달린 상태 뱃지의 색 (OwnerDotBadge, 공지 뱃지). className: 바탕과 글자, dotClassName: 점
// 다크 시안은 밝은 시안과 다른 색이다. 화면마다 색이 다른 뱃지(만료, 환불, 공지 분류 등)는 각 화면에 둔다
export const badgeTones = {
    // 이용중, 활동중, 결제 완료, 게시중
    success: {
        className: 'bg-[var(--prot-color-status-success-alpha-10)] text-[color:var(--prot-color-status-success)] dark:bg-[var(--prot-dark-feedback-successSurface)] dark:text-[color:var(--prot-dark-feedback-success)]',
        dotClassName: 'bg-[var(--prot-color-status-success)] dark:bg-[var(--prot-dark-feedback-success)]',
    },
    // 만료 임박, 휴직, 이벤트, 임시저장
    warning: {
        className: 'bg-[var(--prot-color-status-warning-alpha-12)] text-[color:var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
        dotClassName: 'bg-[var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-brand-primary)]',
    },
    // 휴면, 퇴사
    inactive: {
        className: 'bg-[var(--prot-color-supporting-0f172a-alpha-7)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]',
        dotClassName: 'bg-[var(--prot-color-text-secondary)] dark:bg-[var(--prot-dark-text-secondary)]',
    },
};

// 고르기 칸이 있는 표(회원 관리, 트레이너 관리)
// 고르기 칸 (16px 네모). 누르는 영역은 둘레 8px 까지 넓힌다
// 키보드로 초점이 오면 로그인 상태 유지 체크(AuthCheckBox)처럼 브랜드 색 테두리를 둘러 보이게 한다
export const tableCheckboxClassName = 'block size-[16px] flex-none cursor-pointer rounded-[var(--prot-shared-cornerradius-4,4px)] border before:absolute before:-inset-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgba(245,67,54,0.4)] disabled:cursor-default';

// 고르기 칸 꺼진 모습 (Figma). 다크 시안은 바탕 없이 테두리만 있다
export const tableCheckboxUncheckedClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-transparent';

// 고르기 칸 켜진 모습과 일부 선택 모습. Figma 에 없어 대표 웹 로그인 상태 유지, 공지 노출 대상 체크처럼 브랜드 색으로 채운다 (시안 A, 사용자 결정 12-10)
// 그 두 체크는 다크에서 체크 선이 회색(#b8b8b8)이지만 시안 A 는 다크도 흰 체크다
export const tableCheckboxCheckedClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

// 고른 행 바탕. Figma 에 없어 시안 A 대로 옅은 브랜드 색을 깐다
export const tableSelectedRowClassName = 'bg-[rgba(245,67,54,0.05)] dark:bg-[rgba(245,67,54,0.1)]';

// 표 머리 칸 글자. 세로 자리와 여백은 표마다 Figma 값이 달라 쓰는 쪽이 더한다 (공지, 결제 표도 쓴다)
export const tableHeaderLabelClassName = `min-w-0 truncate font-bold ${captionClassName} ${tertiaryTextClassName}`;

// 표 행의 위 글자와 아래 작은 글자
export const tableMainTextClassName = `truncate ${bodySmallClassName} ${primaryTextClassName}`;

export const tableSubTextClassName = `truncate font-normal ${captionClassName} ${tertiaryTextClassName}`;

// 행 아이콘 버튼 (PROT / Icon Button Kind=Icon Button 58, 49). 테두리 1px 안쪽 여백 5px
export const rowIconButtonClassName = `flex size-[28px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)] border ${borderColorClassName} ${surfaceClassName}`;

// 잘못 입력한 칸의 테두리 색과 안내 글자색 (편의시설 추가 모달의 같은 이름, 센터 가입 계정 만들기와 비밀번호 찾기의 비밀번호 칸)
// 대표 웹 시안에 입력 오류 모습이 없어 트레이너앱 프로필 소개 칸(components/trainer/ProfileIntroFields.jsx) Error 모습을 쓴다
//   테두리는 밝은 border/error, 다크 feedback/error 이고 글자는 밝은 border/error, 다크 text/primary 다. 테두리 두께와 글자 크기는 쓰는 쪽이 정한다
// 테두리 색은 평소 테두리 색 클래스와 같이 붙이지 말고 바꿔 끼운다 (같은 속성이라 어느 쪽이 그려질지 클래스 순서로 정해지지 않는다)
export const errorBorderClassName = 'border-[var(--prot-color-border-error)] dark:border-[var(--prot-dark-feedback-error)]';

export const errorTextClassName = 'text-[color:var(--prot-color-border-error)] dark:text-[color:var(--prot-dark-text-primary)]';

// 입력칸 안내 문구 글자색 (가운데 모달 입력칸, 상담 반려 사유 칸)
export const placeholderClassName = 'placeholder:text-[color:var(--prot-color-supporting-757575)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]';

// 여러 줄 입력칸 (센터 설정 헬스장 소개, 상담 반려 사유). PROT / Card (Kind=Secondary). 높이를 고정하고 넘치면 칸 안에서 스크롤한다
// 다크 시안은 그림자와 위쪽 안쪽 그림자가 있다. 위 간격과 안내 문구 색은 쓰는 쪽이 더한다
export const textareaClassName = `block h-[92.037px] w-full resize-none overflow-y-auto rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] p-[16px] font-semibold outline-none ${bodySmallClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[0px_4px_12px_0px_rgba(20,20,20,0.2),inset_0px_1px_0px_0px_rgba(255,255,255,0.05)]`;

// 가운데 모달 조각. 회원권 추가, 수정 모달(SettingsMembershipModal, Figma 1:14977) 값이다
// 같은 모양으로 만든 PT 상품 추가, 수정(SettingsPtProductModal), 상담 반려(ConsultationRejectModal) 모달이 같이 쓰고,
// 편의시설 추가 모달(SettingsFacilityModal)은 틀, 제목 줄, 아래 띠가 상담 시간 설정 모달 값이라 칸 이름, 입력칸, 아래 띠 버튼만 쓴다
// 틀 (모서리, 바탕, 그림자, 폭 460px). 다크 시안은 그림자가 없다
export const modalPanelClassName = 'max-w-[460px] rounded-[var(--prot-shared-cornerradius-30-90218734741211,30.902px)] bg-[var(--prot-color-surface-default)] shadow-[0px_41.203px_103.007px_0px_rgba(23,23,23,0.28)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none';

// 제목 줄의 아래 구분선과 안쪽 여백. 높이는 쓰는 쪽이 정한다 (회원권, PT 상품은 77.324px, 상담 반려는 안내 문구가 줄을 바꾸면 늘어나게 최소 높이)
export const modalTitleBarClassName = 'border-b-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[17px] pr-[23.8px] pl-[24.02px] dark:border-[var(--prot-dark-border-default)]';

// 제목 아래 글자. 한 줄로 자를지는 쓰는 쪽이 정한다
export const modalDescriptionClassName = `-mt-[1.56px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`;

// 모달 안의 정보 줄 (이름과 값, 줄 사이 구분선). 결제 영수증(PaymentReceiptModal), 이용요금 영수증(BillingReceiptModal), 해지 신청(BillingCancelModal) 모달이 같이 쓴다
export const modalInfoRowClassName = `flex min-h-[40px] items-center justify-between gap-[16px] border-b-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[9px] last:border-b-0 dark:border-[var(--prot-dark-border-default)] ${bodySmallClassName}`;

// 칸 이름. 위 간격은 쓰는 쪽이 더한다
export const modalFieldLabelClassName = `block font-bold whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`;

// 입력칸 (PROT / Input Kind=Input 5, Input 11). 다크 시안은 테두리가 border/control 이다. 안쪽 여백은 쓰는 쪽이 더한다
const modalInputBorderColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-border-control)]';

const modalInputShapeClassName = 'mt-[4.29px] h-[44.018px] w-full min-w-0 rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const modalInputTextClassName = `font-semibold outline-none ${bodySmallClassName} ${primaryTextClassName} ${placeholderClassName}`;

// 입력칸 상자만. 입력칸과 같은 상자에 고른 값을 보여 주는 칸(PT 상품 담당 트레이너)도 쓴다
export const modalInputBoxClassName = `${modalInputShapeClassName} ${modalInputBorderColorClassName}`;

export const modalInputClassName = `${modalInputBoxClassName} ${modalInputTextClassName}`;

// 잘못 입력한 입력칸. 테두리만 오류 색이다 (편의시설 추가의 같은 이름)
export const modalInvalidInputClassName = `${modalInputShapeClassName} ${errorBorderClassName} ${modalInputTextClassName}`;

// 입력칸 안 단위 글자 (회, 개월, ₩). Figma 는 입력칸 가운데보다 2px 위에 그렸다. 좌우 자리는 쓰는 쪽이 더한다
export const modalUnitClassName = `pointer-events-none absolute top-[14.304px] font-semibold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`;

// 아래 버튼 띠
export const modalFooterClassName = 'mt-[22.006px] flex h-[72.603px] items-start justify-end gap-[8.98px] border-t-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-fafbfd)] pt-[15.6px] pr-[23.8px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

// 아래 띠 취소 버튼 (PROT / Controls Kind=Secondary, Size=Medium). 두 버튼 글자는 Figma 수정본 대로 Label small SemiBold(12px)다 (회원권 추가, 수정 모달 12-10 대조)
export const modalCancelButtonClassName = `flex h-[40.018px] w-[51.641px] flex-none cursor-pointer items-center justify-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

// 아래 띠 저장 버튼 (PROT / Controls Kind=Save). 누를 수 없는 모습은 트레이너앱 PT 상품 모달 저장 버튼의 Disabled 모습이다 (PT 상품 추가, 수정, 편의시설 추가)
// 흰 체크 아이콘(다크 시안은 #b8b8b8)은 밝기를 낮춰 누를 수 없는 글자색(#7a7a7a, 다크 #999)에 맞춘다. 다크 시안은 그림자가 없다
export const modalSaveButtonClassName = `flex h-[40.018px] flex-none cursor-pointer items-center justify-center gap-[8px] rounded-[17.168px] bg-[var(--prot-color-brand-primary)] px-[14px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none disabled:[&_img]:brightness-[0.478] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999] dark:disabled:[&_img]:brightness-[0.832]`;

// 붉은 글자 상태 뱃지 (포인트/쿠폰의 '교환 가능', '사용 가능', 보유 기구의 총 대수)
export const brandBadgeClassName = `flex-none rounded-[6px] bg-[rgba(245,67,54,0.08)] px-[8px] py-[3px] font-bold whitespace-nowrap dark:bg-[rgba(245,67,54,0.16)] ${captionClassName} ${brandTextClassName}`;
