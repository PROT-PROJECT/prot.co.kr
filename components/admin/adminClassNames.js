import {
    borderColorClassName,
    captionClassName,
    errorBorderClassName,
    labelClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 관리자 웹 여러 화면이 같이 쓰는 클래스 묶음. 관리자 화면은 Figma 시안이 없어 고객이 고른 시안 A 값이다
// 시안 A 는 대표 웹 부품(ownerClassNames)을 그대로 쓰고, 대표 웹 가운데 모달 입력칸(1.717배로 그려진 modalInputClassName)만 1배 크기(높이 44px, 모서리 14px, 테두리 1px)로 줄였다
// Tailwind 가 클래스를 찾는 곳(components)에 둬야 해서 lib 가 아니라 여기에 둔다

// 수정 패널 칸 이름과 아래 안내 글자
export const adminFieldLabelClassName = `flex items-baseline gap-[6px] font-bold whitespace-nowrap ${labelClassName} ${secondaryTextClassName}`;

export const adminFieldHintClassName = `font-normal ${captionClassName} ${tertiaryTextClassName}`;

// 잘못 입력한 칸의 서버 안내 글자 (422 응답의 칸별 문구)
export const adminFieldErrorClassName = `font-normal ${captionClassName} text-[color:var(--prot-color-border-error)] dark:text-[color:var(--prot-dark-feedback-error)]`;

// 입력칸 모양. 테두리 색은 평소 색과 오류 색을 바꿔 끼운다 (같은 속성이라 같이 붙이면 어느 쪽이 그려질지 클래스 순서로 정해지지 않는다)
const adminInputShapeClassName = `w-full min-w-0 rounded-[14px] border font-semibold outline-none ${labelClassName} ${primaryTextClassName} placeholder:font-normal placeholder:text-[color:var(--prot-color-supporting-757575)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;

const adminInputBorderColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-border-control)]';

const adminInputSurfaceClassName = 'bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export const adminInputClassName = `h-[44px] px-[14px] ${adminInputShapeClassName} ${adminInputBorderColorClassName} ${adminInputSurfaceClassName}`;

export const adminInvalidInputClassName = `h-[44px] px-[14px] ${adminInputShapeClassName} ${errorBorderClassName} ${adminInputSurfaceClassName}`;

// 여러 줄 입력칸. 높이를 고정하고 넘치면 칸 안에서 스크롤한다
export const adminTextareaClassName = `block h-[120px] resize-none overflow-y-auto px-[14px] py-[12px] ${adminInputShapeClassName} ${adminInputBorderColorClassName} ${adminInputSurfaceClassName}`;

export const adminInvalidTextareaClassName = `block h-[120px] resize-none overflow-y-auto px-[14px] py-[12px] ${adminInputShapeClassName} ${errorBorderClassName} ${adminInputSurfaceClassName}`;

// 오류가 난 에디터 칸 (공용 InputEditor 를 감싼 상자). 서식 줄과 글 칸 테두리를 오류 색으로 바꾼다 (input-editor.css 의 --input-editor-border-color)
export const adminInvalidEditorClassName = '[--input-editor-border-color:var(--prot-color-border-error)] dark:[--input-editor-border-color:var(--prot-dark-feedback-error)]';

// 고칠 수 없는 칸 (값만 보여 준다)
export const adminReadonlyClassName = `flex min-h-[44px] w-full min-w-0 items-center rounded-[14px] border bg-[var(--prot-color-surface-canvas)] px-[14px] py-[11px] font-semibold ${labelClassName} ${secondaryTextClassName} ${borderColorClassName} dark:bg-[var(--prot-dark-background-secondary)]`;

// 수정 패널 아래 버튼 (대표 웹 가운데 모달 하단 버튼 줄의 취소, 저장 버튼을 1배 크기로). 글자는 대표 웹 버튼과 같이 Figma 수정본의 Label small SemiBold(12px)다
const adminPanelButtonClassName = `flex h-[40px] flex-none cursor-pointer items-center justify-center rounded-[14px] px-[16px] font-semibold whitespace-nowrap disabled:cursor-default ${labelSmallClassName}`;

export const adminCancelButtonClassName = `${adminPanelButtonClassName} border ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;

// 저장 버튼과 추가 버튼(adminPrimaryButtonClassName) 바탕은 대표 웹 모달 저장, 회원 추가 버튼과 같은 brand primary 다 (사용자 결정 12-10)
export const adminSaveButtonClassName = `${adminPanelButtonClassName} bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999]`;

// 되돌릴 수 없는 동작 버튼 (탈퇴 처리, 삭제)
export const adminDangerButtonClassName = `${adminPanelButtonClassName} border border-[rgba(180,35,24,0.3)] text-[color:var(--prot-color-border-error)] dark:border-[var(--prot-dark-feedback-error)] dark:text-[color:var(--prot-dark-feedback-error)] ${surfaceClassName}`;

// 목록 도구 줄 버튼. 대표 웹 회원 관리의 일괄 연동(adminLineButtonClassName), 회원 추가(adminPrimaryButtonClassName) 버튼과 같은 모양이다
// 대표 웹 Figma 수정본 값을 그대로 쓴다: 글자 Label small SemiBold(12px), 글자 양옆 테두리 포함 16px, 높이 일괄 연동 39px, 회원 추가 38px (12-10)
// 높이와 색은 쓰는 쪽이 더한다. 머리줄 로그아웃 버튼(AdminTopBar)도 같은 모양이다
export const adminToolButtonClassName = `flex flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[10px] border px-[15px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName}`;

export const adminLineButtonClassName = `h-[39px] ${adminToolButtonClassName} border-[var(--prot-color-brand-primary)] text-[color:var(--prot-light-brand-cta-accessible)] dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${surfaceClassName}`;

export const adminPrimaryButtonClassName = `h-[38px] ${adminToolButtonClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

// 목록 툴바 셀렉트박스 (센터 전체, 정렬). 대표 웹 정렬 표시(OwnerSortLabel) 모양이라 Figma 수정본 대로 높이 36px, 글자 Label small SemiBold(12px), 테두리 안쪽 여백 14.5px 다 (12-10)
// 오른쪽 여백은 화살표 자리(테두리 안쪽 14.5px 에 폭 14px)에 글자와 화살표 사이 8px 를 더한 값이다 (AdminToolSelect)
export const adminToolSelectClassName = `flex h-[36px] max-w-[200px] min-w-0 items-center rounded-[10px] border pr-[36.5px] pl-[14.5px] text-left font-semibold ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;

// 브라우저 기본 목록의 화살표는 오른쪽 테두리에 붙어 그려진다. 시안 위치(오른쪽에서 24px)에 화살표를 직접 그린다
export const adminSelectArrowClassName = 'cursor-pointer appearance-none bg-[url(/images/owner-common/icon_chevron_down.svg)] bg-[length:22px] bg-[position:right_13px_center] bg-no-repeat pr-[42px] disabled:cursor-default dark:bg-[url(/images/owner-common/icon_chevron_down_dark.svg)]';

// 표 상태 뱃지(OwnerDotBadge)의 높이와 여백. 대표 웹 회원 관리 상태 뱃지(높이 19.33px)와 같다
export const adminDotBadgeClassName = 'h-[19.33px] w-fit items-center pr-[6.26px] pl-[6px]';
