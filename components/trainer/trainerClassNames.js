import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";

// 트레이너앱 여러 화면이 같이 쓰는 클래스 묶음 (처음에는 회원 화면 1:11689, 1:11899, 1:11997 에서 만들었다)
// Tailwind 가 클래스를 찾는 곳(components)에 둬야 해서 lib 가 아니라 여기에 둔다

// PROT / Card (State=Default). 밝은 시안은 옅은 테두리와 PROT/Elevation/Level 6 그림자
// 다크 시안은 회색 바탕에 위쪽 안쪽 흰 5% 1px 선과 더 진한 그림자(PROT/Dark/Glass/Surface)가 있다
// 여백은 카드마다 Figma 값이 달라서 쓰는 쪽이 더한다
export const cardClassName = 'rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// brand primary 글자 (수업시작확정, 수업종료확정 모달의 남은 시간)
export const brandTextClassName = 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

// 화면 제목 줄의 가운데 제목 (Body 16px)
export const headerTitleClassName = 'whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]';

// 화면 오른쪽 아래 빨간 + 버튼(PROT / Icon Button) 자리 (회원 목록, 회원 루틴, 일정)
// Figma + 버튼은 탭바(아래 20px) 위 약 10px 에 있다. 탭바를 아래 29px 로 통일한 만큼 올려 탭바와 그 간격을 둔다
export const floatingButtonBarClassName = 'pointer-events-none fixed inset-x-0 bottom-0 mx-auto flex max-w-[var(--app-max-width)] justify-end pr-[20px] pb-[calc(101px+env(safe-area-inset-bottom))]';

// + 버튼 모양. 그림자는 화면마다 Figma 값(25%, 15%)이 달라 쓰는 쪽이 더한다. 다크 시안은 그림자가 없다
export const floatingButtonClassName = 'pointer-events-auto flex size-[48px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-48,48px)] bg-[var(--prot-color-brand-primary)] p-[11.368px] dark:bg-[var(--prot-dark-brand-primary)] dark:drop-shadow-none';

// 운동 목적 칩 PROT / Controls (Kind=Secondary, Size=Small). 수업 예약 승인 화면과 요청 상세 시트가 같이 쓴다
// Figma 수정본은 높이 40.31px, 글자 Label small SemiBold(12px)다. 출력의 안쪽 여백(9.153px, 10.153px)은 테두리 1.153px 이 더해진 값이라 테두리 안쪽 8px, 9px 로 둔다. 문구가 API 값이라 폭을 고정하지 않는다
export const purposeChipClassName = `flex min-h-[40.31px] min-w-[44px] max-w-full items-center justify-center rounded-[115.327px] border-[1.153px] border-[var(--prot-color-supporting-eeeff0)] bg-[var(--prot-color-surface-default)] px-[8px] py-[9px] font-semibold text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`;

// 고르는 칩 PROT / Badge (Size=Small) (운동 추가 부위 칩 1:12649, 프로필 편집 전문분야 시트)
// 칩 이름은 API 값이 될 수 있어서 폭을 고정하지 않는다. Figma 수정본 칩은 높이 33px, 글자가 Label small SemiBold(12px)이고 바깥 테두리에서 8px 안쪽에 있다 (테두리 1px + 7px)
export const badgeChipClassName = 'flex h-[33px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] border px-[7px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

// 고른 칩 (Kind=Primary). 다크 시안은 바탕과 테두리가 dark brand primary, 글자가 dark background main 이다
export const selectedBadgeChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

// 고르지 않은 칩 (Kind=Secondary)
export const otherBadgeChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// PROT / Input / Textarea 칸 (62px 에서 시작해 글이 늘면 함께 늘어난다). 트레이너 프로필 소개, 회원 일지 작성 루틴 메모가 같이 쓴다
// 입력한 글자는 본문 색, placeholder 는 Figma 글자색이다. 테두리 색은 textareaBorderClassName 이나 오류 테두리를 같이 준다
export const textareaFieldClassName = `block min-h-[62px] w-full resize-none rounded-[18px] border bg-[var(--prot-color-surface-default)] p-[16px] font-normal outline-none field-sizing-content text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName} placeholder:text-[color:var(--prot-light-text-tertiary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;

// 글 하나를 받는 바텀시트 (수업일지 외부 링크 JournalLinkSheet 의 Figma 1013:6127 모양. 코칭 메모 CoachingMemoSheet 가 같은 모양을 쓴다)
// 시트 판, 가운데 제목, 제목 아래 안내, 아래 [취소]와 주 버튼. 다크는 다른 시트와 같은 다크 색이다
// 키보드가 올라와 시트가 최대 높이(BottomSheet)보다 길어지면 버튼이 키보드 뒤로 가지 않게 시트 안에서 스크롤한다
export const inputSheetPanelClassName = 'flex flex-col items-center gap-[16px] overflow-y-auto overscroll-contain rounded-t-[24px] bg-[var(--prot-color-surface-default)] px-[20px] pt-[32px] pb-[calc(24px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]';
export const inputSheetTitleClassName = `font-semibold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;
// 안내 문구 회색은 Figma PROT/Color/text/secondary(#646464)다 (secondaryTextClassName 의 #606060 과 다르다)
export const inputSheetDescriptionClassName = `font-normal ${bodySmallClassName} text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;
const inputSheetActionLabelClassName = `font-semibold whitespace-nowrap ${labelClassName}`;
export const inputSheetCancelButtonClassName = `flex min-h-[48px] min-w-[90px] flex-none cursor-pointer items-center justify-center rounded-[12px] bg-[var(--prot-color-surface-canvas)] px-[16px] dark:bg-[var(--prot-dark-surface-elevated)] ${inputSheetActionLabelClassName} ${primaryTextClassName}`;
export const inputSheetSubmitButtonClassName = `flex min-h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[12px] bg-[var(--prot-color-brand-primary)] px-[16px] text-[color:var(--prot-color-surface-default)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:disabled:bg-[#333] dark:disabled:text-[#999] ${inputSheetActionLabelClassName}`;

// 입력칸 아래 오른쪽 글자 수 '12 / 1000' (수업일지 후기, 지난 수업 일지 작성 후기, 코칭 메모 시트)
export const characterCountClassName = `text-right font-normal ${captionClassName} ${secondaryTextClassName}`;

// PROT / Input / Textarea 기본 테두리와 Focus 상태(테두리 brand primary 40%)
export const textareaBorderClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] focus:border-[rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-surface-selected)] dark:focus:border-[rgba(245,67,54,0.4)]';

// + 기구 라이브러리에서 추가 버튼. PROT / Button (Kind=Secondary, Size=Medium) 점선 테두리이고 다크 시안은 다크 카드 색이다
// 회원 일지 작성(RoutineForm)의 구성 운동 아래 버튼이고, 운동추가 목록 끝과 빈 목록 안내 아래(ExercisePicker)에도 같은 버튼을 둔다 (Figma 운동추가에는 없다)
export const libraryButtonClassName = 'mt-[8px] flex h-[46.67px] w-full items-center justify-center rounded-[12px] border border-dashed border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[8px] font-bold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// 운동추가 다음으로, 기구 라이브러리 추가하기 버튼 (PROT / Button, Size=Medium). 그림자는 운동추가 Figma 값(15%)이다
// 누를 수 없을 때는 PROT / Button Disabled 모습(disabledNextButtonClassName)을 따로 그린다
export const nextButtonClassName = `flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

// 운동추가 다음으로, 기구 라이브러리 추가하기를 누를 수 없을 때 (PROT / Button Disabled). nextButtonClassName 과 같은 자리를 차지한다
export const disabledNextButtonClassName = `h-[48px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`;

// 운동추가, 기구 라이브러리 하단 버튼 띠. Figma 띠는 운동 목록 아래에 이어 놓여 있지만 버튼 뒤 바탕이라 화면 아래에 고정한다 (회원앱 예약 다음으로와 같은 기준)
// 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다
export const exerciseBottomBarClassName = `flex items-start gap-[8px] px-[20px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`;

// 운동추가, 기구 라이브러리, 세트 설정 하단 이전으로 버튼 (PROT / Button, Size=Medium). 이전으로 글자는 밝은 시안이 muted contrast(#666) 다
// 회원 일지 작성과 지난 수업 일지 작성의 운동 추가가 같이 쓴다 (ExercisePicker, ExerciseLibraryPicker, ExerciseSetTable 의 ExerciseSetScreen)
export const previousButtonClassName = `flex h-[48px] w-[132.24px] flex-none cursor-pointer items-center justify-center rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] ${labelClassName}`;
