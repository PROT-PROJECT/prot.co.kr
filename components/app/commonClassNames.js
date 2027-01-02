export const fixedBottomClassName = 'fixed inset-x-0 bottom-0 mx-auto max-w-[var(--app-max-width)]';

// 회원앱 화면 아래 버튼 줄. Figma 는 화면 아래 28px 위에 높이 52px 버튼(버튼 사이 8px)을 둔다 (PT 예약 상세, 나의 운동, 운동 기록)
// 낮은 화면에서 본문이 버튼 줄 뒤로 지나가지 않게 화면 바탕색을 깔고, 아래 안전 영역만큼 더 올린다
export const bottomButtonBarClassName = `${fixedBottomClassName} flex gap-[8px] bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pt-[12px] pb-[calc(28px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]`;

// Figma 하단 shadow 띠. 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다
export const bottomFadeClassName = 'bg-linear-to-t from-[#f6f6f6] from-60% to-[rgba(246,246,246,0)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]';

export const selectedChipColorClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

export const otherChipColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]';

const primaryButtonBaseClassName = 'flex cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

export const primaryButtonClassName = `${primaryButtonBaseClassName} font-semibold`;

// 수정본에서도 글자가 Bold 로 남은 주 버튼 (프로필확인 예약하기, 인증번호 받기, 헬스장 관리 헬스장 추가하기)
export const boldPrimaryButtonClassName = `${primaryButtonBaseClassName} font-bold`;

// PROT / Button (Kind=Primary, State=Disabled). 그림자가 없고 글자가 SemiBold 다. primaryButtonClassName 대신 쓴다
export const disabledPrimaryButtonClassName = 'flex items-center justify-center rounded-[100px] bg-[var(--prot-color-supporting-e6e8ec)] px-[8px] text-center font-semibold whitespace-nowrap text-[#7a7a7a] dark:bg-[#333] dark:text-[#999]';

// PROT / Button (Kind=Secondary). 흰 바탕에 옅은 테두리
export const secondaryButtonClassName = 'flex cursor-pointer items-center justify-center rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// PROT / Button (Size=Medium). 높이 44px, 모서리 16px. 회원앱 대화의 수업 안내 카드와 수업 만족도의 버튼이 같이 쓴다. 폭과 글자 크기는 쓰는 쪽이 정한다
export const mediumButtonClassName = 'flex h-[44px] min-w-0 cursor-pointer items-center justify-center rounded-[16px] px-[8px] font-semibold whitespace-nowrap';

// PROT / Button (Kind=Primary, Size=Medium) 의 색. 다크 시안은 그림자가 없다
export const mediumPrimaryButtonColorClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

// PROT / Button (Kind=Secondary, Size=Medium) 의 색. 1px 테두리 안쪽 여백은 mediumButtonClassName 의 8px 그대로다
export const mediumSecondaryButtonColorClassName = 'border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// PROT / Card / Patterns. 수업일지확인(1:6274)의 트레이너 카드, 운동 카드와 끝난 운동 기록(WorkoutRecord)이 쓴다. 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있다. 안쪽 여백은 쓰는 쪽이 정한다
export const patternCardClassName = 'rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// 버튼 글자 크기. 수정본 PROT / Button 원본은 Label(14px)이다
export const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

// 버튼 글자 크기 (Figma Label/Large 16px). 수정본에서 16px 로 남은 버튼(프로필확인 예약하기, 인증번호 받기 등)이 쓴다
export const labelLargeClassName = 'text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)]';

// PROT / Controls (Kind=Menu row). 다크 시안은 그림자가 없다. 안의 글자와 화살표는 MenuRowContent 가 그린다
export const menuRowClassName = 'flex h-[47.33px] w-full cursor-pointer items-center justify-between rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

// 말풍선 도움말 (Figma PROT / Tooltip Kind=Tooltip 1). 대표 웹 대시보드 (?) 도움말과 앱의 (i) 안내(InfoTip)가 같이 쓴다. 자리와 보이는 방식은 쓰는 쪽이 정한다
// Figma 안쪽 테두리는 높이에 들어가지 않아서 여백(8px, 12px)에서 테두리 1px 를 뺀다
export const tooltipClassName = 'rounded-[var(--prot-shared-cornerradius-8,8px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[11px] py-[7px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] drop-shadow-[2px_4px_2px_rgba(0,0,0,0.1)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)] dark:drop-shadow-none';

export const policyBoxClassName = 'rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] py-[12px] dark:bg-[var(--prot-dark-background-secondary)]';

export const policyLinkButtonClassName = 'relative touch-target cursor-pointer self-start text-left font-semibold underline underline-offset-2 text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
