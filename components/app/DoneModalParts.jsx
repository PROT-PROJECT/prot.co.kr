import ThemeImg from "@/components/ThemeImg";

// 완료 모달(문의 완료 1:5612, 예약 신청 접수 1:8054, 트레이너앱 가능시간 등록 완료 12:20559)과 상태 모달(로그인 결과, 체크인 결과, 운동 시작)이 같이 쓰는 부품
// Figma 수정본(12-04)은 이 모달들을 같은 틀로 바꿨다: 안쪽 24px 에 그림, 제목과 설명(914:), 카드, 완료 동작(914:)을 16px 간격으로 쌓고 제목은 Title SemiBold, 버튼 글자는 SemiBold, 주 버튼은 brand primary 다

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 수정본 모달 판 (안쪽 24px, 부품 사이 16px). 다크 시안은 그림자가 없다
export const stateModalPanelClassName = 'flex flex-col items-center gap-[16px] rounded-[var(--prot-shared-cornerradius-24,24px)] bg-[var(--prot-color-surface-default)] p-[24px] drop-shadow-[0px_20px_25px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

// 왼쪽 정렬 안내 모달 판과 제목. 확인 모달(ConfirmModal, Figma 회원탈퇴_modal 1:5674)의 모양이고 체크인 화면의 비콘 체크인 안내 모달(BeaconCheckInHelp)도 같이 쓴다
export const dialogPanelClassName = 'flex flex-col gap-[16px] rounded-[var(--prot-shared-cornerradius-22,22px)] bg-[var(--prot-color-surface-default)] p-[24px] drop-shadow-[0px_20px_25px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

export const dialogTitleClassName = 'font-semibold break-keep text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 수정본 모달의 제목(Title SemiBold)과 안내(BodySmall Regular). 둘은 '제목과 설명' 묶음으로 6px(로그인 결과는 8px) 띄운다
export const stateModalTitleClassName = 'w-full text-center font-semibold break-keep text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const stateModalDescriptionClassName = `w-full text-center font-normal break-keep whitespace-pre-line ${bodySmallClassName} ${secondaryTextClassName}`;

// 수정본 모달의 '제목과 설명' 묶음 (Figma 914:). 쓰는 모달은 모두 가운데 정렬이다
// titleId: 제목 id (CenterModal labelledBy), title: 제목, children: 설명, gapClassName: 제목과 설명 사이 (로그인 결과, 확인 모달은 8px)
export function StateModalHeading({titleId, title, children, gapClassName = 'gap-[6px]'}) {
    return (
        <div className={`flex w-full flex-col ${gapClassName}`}>
            <h2 id={titleId} className={stateModalTitleClassName}>{title}</h2>
            <p className={stateModalDescriptionClassName}>{children}</p>
        </div>
    );
}

// 가운데 모달 아래 버튼 (Figma Button, Size=Medium). 두 버튼은 Figma 폭 비율대로 grid 로 놓는다
export const modalButtonClassName = 'flex h-[48px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] px-[8px] text-center whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export const modalButtonRowClassName = 'grid w-full grid-cols-[145.67fr_144.33fr] gap-[8px]';

// 수정본 모달의 완료 동작 줄 (Figma 두 버튼 144px, 142px)
export const stateModalButtonRowClassName = 'grid w-full grid-cols-[144fr_142fr] gap-[8px]';

// 닉네임 수정 모달의 오른쪽 주 버튼 (Button Kind=Primary, Size=Medium). Figma 수정본에서도 이 버튼만 글자가 Bold 로 남아 있다. modalButtonClassName 과 같이 쓴다
// 누를 수 없을 때는 이 클래스 대신 commonClassNames 의 disabledPrimaryButtonClassName(Button Disabled 변형 색)을 쓴다. 왼쪽 보조 버튼은 secondaryButtonClassName 이다
export const modalBrandButtonClassName = 'bg-[var(--prot-color-brand-primary)] font-bold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

// 수정본 모달의 주 버튼(확인, 복구하기, 회원가입) 색. brand primary 바탕에 SemiBold 흰 글자다. modalButtonClassName 과 같이 쓴다
export const modalPrimaryButtonClassName = 'bg-[var(--prot-color-brand-primary)] font-semibold text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

// 완료 표시. 붉은 원 안의 체크 (다크 시안은 단색 원)
export function DoneCheckBadge() {
    return (
        <span className="flex size-[72px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-72,72px)] bg-[linear-gradient(135deg,rgb(245,67,54)_0%,rgb(214,44,32)_100%)] drop-shadow-[0px_12px_14px_rgba(245,67,54,0.33)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none">
            <ThemeImg className="flex-none" src="/images/app-common/icon_check_circle.svg" darkSrc="/images/app-common/icon_check_circle_dark.svg" width={36} height={36} alt=""/>
        </span>
    );
}

// PROT / Card (Kind=Gym details 60). 이니셜 원과 두 줄(이름, 설명). 이름과 설명은 API 값이라 한 줄로 자른다
// initial: 원 안 글자, title: 이름, description: 설명
export function InitialInfoCard({initial, title, description}) {
    return (
        <div className="flex h-[67.33px] w-full items-start rounded-[var(--prot-shared-cornerradius-14,14px)] border border-[var(--prot-color-brand-primary-alpha-13)] bg-[var(--prot-color-surface-canvas)] px-[15.67px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
            {/* 수정본은 이니셜 원이 brand primary 다 */}
            <span className="mt-[13.66px] flex size-[38px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-19,19px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-background-main)]">{initial}</span>
            </span>
            <span className="mt-[15px] ml-[10px] flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className={`truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{title}</span>
                <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</span>
            </span>
        </div>
    );
}
