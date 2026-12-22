// 회원앱, 트레이너앱 입력칸(PROT / Input)의 클래스 묶음. 이름 칸(NameField)과 휴대폰 번호 칸(ContactField)이 같이 쓴다
// Tailwind 가 클래스를 찾는 곳(components)에 둬야 해서 lib 가 아니라 여기에 둔다
// 높이, 안쪽 여백, 지우기 버튼의 다크 바탕색은 Kind 마다 Figma 값이 달라서 쓰는 쪽이 더한다

// 입력칸 위 라벨 (성함, 휴대폰 번호, 닉네임)
export const fieldLabelClassName = 'block font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// PROT / Input 상자. 누르면 Figma Focus 상태(테두리 brand primary 40%)가 된다. Figma 는 변수값(#f54336)에 투명도 40% 를 걸어 둔 값이라 rgba 로 쓴다
export const inputBoxClassName = 'flex items-center rounded-[var(--prot-input-cornerradius-14,14px)] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] focus-within:border-[rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:focus-within:border-[rgba(245,67,54,0.4)]';

// Figma 의 입력 커서(1.5px 세로 막대)는 실제 커서 색으로 옮긴다
export const inputClassName = 'h-[26px] w-full min-w-0 bg-transparent font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] caret-[var(--prot-color-brand-primary)] outline-none dark:text-[color:var(--prot-dark-text-primary)] dark:caret-[var(--prot-dark-brand-primary)]';

// 입력칸 안 지우기 버튼의 누르는 영역. 왼쪽 입력칸과 10px 라 그쪽은 8px 만 넓히고 위아래는 44px 까지 넓힌다 (public/css/tailwind.css 의 touch-target 설명)
export const fieldClearTouchClassName = 'relative before:absolute before:-inset-y-[11px] before:-left-[8px] before:-right-[11px]';

// 입력칸 오른쪽 지우기 버튼
export const clearButtonClassName = 'flex size-[22px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-input-cornerradius-22,22px)] bg-[var(--prot-color-surface-canvas)]';

// 칸 위에 겹쳐 누르면 기기의 달력을 띄우는 투명한 날짜 입력. 고르는 화면이 Figma 에 없는 날짜 칸은 그려진 칸 모양 그대로 두고 이것을 겹친다 (확정된 것 트레이너-4)
// 겹치는 칸에 relative 를 준다. 트레이너앱 가능시간 등록 시트의 종료일이 쓴다. 목록에서 고르는 칸은 기기 선택(select) 대신 목록 시트(AppSelect)를 쓴다
export const nativePickerClassName = 'absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default';
