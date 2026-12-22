// 트레이너 프로필 편집(1:8648)과 그 화면이 띄우는 소속센터(1:8968), 경력(1:8949), 자격증(1:8908) 시트가 같이 쓰는 클래스 묶음
// Tailwind 가 클래스를 찾는 곳(components)에 둬야 해서 lib 가 아니라 여기에 둔다
// Figma 프로필 편집 묶음은 1.381배로 그려져 있어서 테두리(1.381px), 모서리 값이 다른 화면과 다르다

export const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// Body 16px, Title 20px 글자 크기
export const bodyClassName = 'text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]';

export const titleClassName = 'text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)]';

// PROT / Button (Kind=Primary, Size=Large). 공용 primaryButtonClassName 과 그림자 값이 달라서 따로 둔다. 다크 시안은 그림자가 없다
export const saveButtonClassName = 'flex h-[51.996px] cursor-pointer items-center justify-center rounded-[138.068px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_8.284px_11.045px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

// 프로필 편집 카드 (PROT / Card / Patterns, Kind=Schedule 94, Profile credentials 95). 다크 시안은 위쪽 안에 흰 5% 1px 선(inset 그림자)과 그림자가 있다
export const editCardClassName = 'rounded-[var(--prot-shared-cornerradius-24-852195739746094,24.852px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// 프로필 편집 시트 바탕. 밝은 시안은 아래로 진 그림자(PROT/Elevation/Level 43)가 있고 다크 시안은 그림자가 없다
// 화면이 시트보다 낮으면 시트 안에서 스크롤한다
export const sheetPanelClassName = 'overflow-y-auto overscroll-contain rounded-tl-[33.136px] rounded-tr-[33.136px] bg-[var(--prot-color-surface-default)] pb-[env(safe-area-inset-bottom)] drop-shadow-[0px_16.568px_27.614px_rgba(23,23,23,0.16)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

// 시트 딤 (Figma overlayBackground 검정 45%). 누르면 닫힌다 (BottomSheet)
export const sheetDimClassName = 'bg-[rgba(0,0,0,0.45)]';
