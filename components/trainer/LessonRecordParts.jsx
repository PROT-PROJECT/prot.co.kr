import Img from "@/components/Img";
import BackButton from "@/components/app/BackButton";
import {disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";
import {bodySmallClassName, captionClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

/*
 * 트레이너앱 지난 수업 기록 화면들이 같이 쓰는 부품 (Figma 수정본 1005:7633 작성할 수업 선택, 1005:7936 수업 일지 작성, 1005:8380 기록 완료, 다크 1005:7718, 1005:8028, 1005:8452)
 * 세 화면 모두 가운데 제목 머리줄, 왼쪽 위 뒤로가기, 위 10px 부터 시작하는 본문, 아래에 붙은 116px 작업 줄(안내 한 줄과 큰 버튼)이 같다
 * 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다. 탭바가 없는 화면이다
 */

// 트레이너앱 공용 글자 클래스를 이 화면들도 그대로 쓴다
export {bodySmallClassName, captionClassName, primaryTextClassName};

// Figma 는 이 화면들의 회색 글자를 PROT/Color/text/secondary(#646464)로 그렸다 (공용 secondaryTextClassName 은 #606060)
export const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 주소에 쉼표로 이은 수업 id 목록 ('835,836' -> [835, 836]). 수업 일지 작성과 기록 완료가 같이 쓴다
export const parseLessonIds = (value) => (value ? value.split(',').filter(Boolean).map(Number) : []);

// 빨간 글자 칩 (작성 순서 '1 / 2', 수업 완료). 다크 시안은 붉은 회색 바탕이다
export const brandChipClassName = 'flex-none rounded-[6px] bg-[var(--prot-color-surface-brand-subtle)] px-[8px] py-[3px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]';

export const titleSmallClassName = 'text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]';

// 버튼 글자 (PROT/Type/Label 14px, 줄 20px)
export {labelClassName};

// 본문. 위는 Figma 스크롤 영역(y 98) 안 10px, 아래는 고정 작업 줄(116px)만큼 비운다
export const recordContentClassName = 'mt-[24px] flex flex-col px-[20px] pb-[136px]';

// 흰 카드 (행, 실제 수업 확인, 운동 기록). Figma 는 테두리를 높이에 넣고 여백 16px 을 그 안쪽에서 잰다. 다크 시안은 회색 바탕이다
export const recordCardClassName = 'rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

// 오른쪽 작은 글자 버튼 (PROT / Button Kind=Quiet Size=Small: [수정], [운동 추가], [확인 후 보내기]). 높이 36px 에 누르는 영역만 44px 로 넓힌다
export const quietButtonClassName = `relative flex h-[36px] flex-none cursor-pointer items-center justify-center rounded-[12px] px-[8px] font-semibold whitespace-nowrap touch-target text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:text-[color:var(--prot-dark-text-primary)]`;

// 아래 작업 줄의 큰 버튼 (PROT / Button Size=Large). 다크 시안은 그림자가 없다
export const recordPrimaryButtonClassName = `flex h-[52px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[115.327px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

export const recordDisabledButtonClassName = `h-[52px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`;

export const recordSecondaryButtonClassName = `flex h-[52px] flex-none cursor-pointer items-center justify-center rounded-[115.327px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[9px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] ${labelClassName}`;

// 머리줄. 뒤로가기는 Figma 24px 아이콘 자리(x 18, y 14) 가운데에 22px 공용 버튼 가운데를 맞춘다. 제목은 화면 가운데에 있다 (수업 예약 승인과 같다)
// title: 가운데 제목, fallbackHref: 돌아갈 기록이 없을 때 갈 곳
export function LessonRecordHeader({title, fallbackHref}) {
    return (
        <header className="relative pt-[15px] pl-[19px]">
            <BackButton fallbackHref={fallbackHref}/>
            <h1 className={`pointer-events-none absolute inset-x-0 top-[12px] text-center font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>{title}</h1>
        </header>
    );
}

// 화면 아래 작업 줄 (Figma 기록 작업 116px: 위 구분선, 안내 한 줄, 큰 버튼). notice: 안내 한 줄 (없으면 버튼만), children: 버튼
export function LessonRecordBottomBar({notice = null, children}) {
    return (
        <div className={`${fixedBottomClassName} z-10 flex flex-col items-center gap-[10px] border-t border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[20px] pt-[10px] pb-[calc(25px+env(safe-area-inset-bottom))] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]`}>
            {notice !== null && <p className={`max-w-full truncate text-center font-medium ${captionClassName} ${secondaryTextClassName}`}>{notice}</p>}
            <div className="flex w-full items-start gap-[8px]">{children}</div>
        </div>
    );
}

// 둥근 체크 (PROT / Checkbox). 고른 모습은 밝은, 다크 시안이 같은 빨간 원이다
export function LessonRecordCheckbox({isChecked}) {
    if (isChecked) return <Img className="flex-none" src="/images/trainer-lesson-records/icon_checkbox_checked.svg" width={20} height={20} alt=""/>;

    return <span className="size-[20px] flex-none rounded-[20px] border border-[var(--prot-color-supporting-0f172a-alpha-15)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]"/>;
}

// 제목 묶음 (큰 제목과 아래 설명). title: 큰 제목, description: 설명
export function LessonRecordIntro({title, description}) {
    return (
        <div className="flex flex-col gap-[6px]">
            <h2 className={`font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{title}</h2>
            <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</p>
        </div>
    );
}
