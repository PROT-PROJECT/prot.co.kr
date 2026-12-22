import {bodySmallClassName, errorBorderClassName, errorTextClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 로그인(1:14414), 센터 가입(1:14450) 입력칸, 칸 이름, 제출 버튼, 제목과 설명 글자의 같은 모양 (Figma 없이 만든 계정 만들기, 비밀번호 찾기도 쓴다)
// 입력칸: PROT / Controls (Kind=Input credential), PROT / Input (Kind=Input 10), PROT / Search (Kind=Search 8). 세 세트 모두 상태 변형이 Default 하나라 초점 모양을 넣지 않는다
//   글자는 테두리 안쪽 13.67px + 2px (오른쪽 13.66px + 2px) 에서 시작한다
//   다크 테두리는 Figma 가 로그인 두 칸, 대표자 휴대폰, 주소를 border/control(#858585), 헬스장 이름, 사업자 등록번호, 인증번호를 surface/selected(#3d3d3d)로 그렸다
//   Input credential 원본(31:81362)의 값이고 더 많은 칸이 쓰는 border/control 로 통일했다
// 제출 버튼: PROT / Button (Kind=Primary, Size=Large). 크기, 모서리, 글자는 인스턴스 값이고, 초점(Focus)과 누를 수 없는(Disabled) 모습은 세트 변형(89:48469, 89:48471, 다크 89:48550, 89:48552)의 색을 쓴다

export const authLabelClassName = `block font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`;

// 입력칸 테두리 색. 잘못 입력한 칸은 이 색 대신 오류 색(ownerClassNames 의 errorBorderClassName)으로 바꿔 끼운다
const authInputBorderColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-control)]';

const authInputShapeClassName = 'h-[46px] w-full min-w-0 rounded-[12px] border bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 테두리 상자만. 안쪽에 버튼이 같이 들어가는 칸(주소)이 쓴다
export const authInputBoxClassName = `${authInputShapeClassName} ${authInputBorderColorClassName}`;

export const authInputTextClassName = 'min-w-0 text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] font-medium text-[color:var(--prot-color-text-primary)] outline-none dark:text-[color:var(--prot-dark-text-primary)]';

export const authInputClassName = `${authInputBoxClassName} ${authInputTextClassName} pr-[15.66px] pl-[15.67px]`;

// 잘못 입력한 입력칸. 테두리만 오류 색이다 (센터 가입 계정 만들기, 비밀번호 찾기의 비밀번호와 비밀번호 확인)
// 다크에서 안내 글자 색(text/primary)이 평소 안내 글자(text/secondary)와 거의 구분되지 않아 테두리로도 알린다 (편의시설 추가 모달의 같은 이름과 같은 오류 색)
export const authInvalidInputClassName = `${authInputShapeClassName} ${errorBorderClassName} ${authInputTextClassName} pr-[15.66px] pl-[15.67px]`;

export const authSubmitClassName = 'flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-[var(--prot-color-brand-primary)] px-[8px] text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_4px_6px_rgba(106,106,106,0.2)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] focus-visible:drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:focus-visible:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999]';

// 입력 묶음 제목. 위 간격은 쓰는 쪽이 더한다
// 로그인, 비밀번호 찾기는 Display 크기다
export const authTitleClassName = `text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] font-extrabold ${primaryTextClassName}`;

// 센터 가입 단계 화면(헬스장 정보, 계정 만들기, 코드 발급 완료)은 Heading 크기다
export const authSignUpTitleClassName = `text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] font-extrabold ${primaryTextClassName}`;

// 제목 아래 설명 (로그인, 비밀번호 찾기, 센터 가입 단계 화면). 위 간격은 쓰는 쪽이 더한다
export const authDescriptionClassName = `font-normal ${bodySmallClassName} ${secondaryTextClassName}`;

// 입력칸 아래 안내 문구 (센터 가입 사업자 등록번호, 계정 만들기와 비밀번호 찾기의 비밀번호 규칙). 위 간격은 쓰는 쪽이 더한다
export const authHintClassName = `font-normal ${bodySmallClassName} ${tertiaryTextClassName}`;

// 입력칸 아래 잘못 입력한 안내 (비밀번호 규칙에 맞지 않음, 비밀번호 확인 불일치). 위 간격은 쓰는 쪽이 더한다
// 글자색은 ownerClassNames 의 errorTextClassName (트레이너앱 프로필 소개 칸 Error message 색)이다
export const authErrorClassName = `font-normal ${bodySmallClassName} ${errorTextClassName}`;

// 가입 완료 아래 버튼 글자 (트레이너에게 공유하기, 대시보드로 이동)
export const authButtonLabelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] whitespace-nowrap';
