import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {LessonStatus} from "@/enums/statuses";
import {formatTime, getLessonBodyPartLabel, getNameInitial} from "@/lib/util/utils";

// 트레이너 일정 행. Figma PROT / Card / Patterns 의 Content 74, 75, 76, 77 인스턴스
// 홈 오늘의 일정(1:10657)과 전체일정(1:9603, 1:11007)이 같은 컴포넌트를 같은 문구로 쓴다
//   Content 75: 시간, 회원명, 내용 / Content 76: 회원명 옆 NEW 뱃지 / Content 77: 회원명 앞 첫 글자 원 / Content 74: 첫 글자 원과 회원명 옆 체크 표시
//   시작하지 않고 지난 수업은 Content 76 의 NEW 자리에 빨간 글자를 단다. 홈은 '일지 작성'(31:57215), 전체일정은 '확인 필요'(1:9603)
// Figma 프로토타입에 행 연결이 없지만 오른쪽 화살표가 있는 행이라, 누르면 수업 상세 시트(LessonDetailSheet)를 여는 버튼으로 둔다 (사용자 지시 12-11. 여는 것은 쓰는 쪽이 onClick 으로 한다)
// Figma 오토레이아웃은 테두리(1px)를 높이에 넣고 여백을 그 안쪽에서 잰다. 출력의 여백(12.667px, 14.667px)은 테두리가 더해진 값이라 1px 를 뺀 값을 쓴다
// 회원명과 내용은 API 값이라 한 줄로 두고 길면 말줄임한다 (행 높이를 시안대로 유지)
// 다크 시안은 카드가 회색 바탕에 그림자와 위쪽 안쪽 그림자가 있고, 구분선이 밝은 색이다

const rowClassName = 'flex items-center gap-[12px] rounded-[16px] border';

// State=Default, Disabled 의 카드. Disabled 는 같은 모양에 투명도만 있다
const defaultCardClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[13.667px] py-[11.667px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// State=Selected. Figma 여백이 다른 카드보다 0.667px 커서 행이 1.333px 높다. 다크 시안은 그림자가 없다
const selectedCardClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] px-[14.333px] py-[12.333px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)]';

const stateClassNames = {
    default: {
        card: defaultCardClassName,
        time: 'text-[color:var(--prot-color-text-primary)]',
    },
    disabled: {
        card: `${defaultCardClassName} opacity-55`,
        time: 'text-[color:var(--prot-color-text-primary)]',
    },
    selected: {
        card: selectedCardClassName,
        time: 'text-[color:var(--prot-light-brand-cta-accessible)]',
    },
};

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 회원명 옆 글자 뱃지 (NEW, 일지 작성, 확인 필요). 글자색과 좌우 여백은 뱃지마다 다르다
const badgeClassName = 'flex h-[24px] flex-none items-center rounded-[6px] bg-[var(--prot-color-supporting-feedeb)] py-[3px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 수업 상태별 행 모습. 끝난 수업은 흐리게(Disabled), 진행 중인 수업은 강조(Selected), 시작 전 수업은 기본이다 (설계 08 시더의 오늘 일정 예시)
const lessonRowStates = {
    [LessonStatus.SCHEDULED]: 'default',
    [LessonStatus.IN_PROGRESS]: 'selected',
    [LessonStatus.COMPLETED]: 'disabled',
};

/*
 * 트레이너 수업 목록(GET /api/trainer/lessons)의 수업 한 건을 일정 행 값으로 바꾼다. 홈 오늘의 일정과 전체일정이 같이 쓴다 (설계 08 화면별 API 71)
 * 내용은 일지의 부위와 회차다. 시작 전 수업은 일지가 없어 회차만 쓰고, 첫 회차는 '신규' 와 NEW 뱃지다
 * 체크 표시는 일지를 회원에게 보냈을 때(journal.written_at)다. 저장, 임시저장만 한 일지는 미발송이라 체크하지 않는다
 * 첫 글자 원은 Figma 에서 체크 표시가 있는 행에만 있다
 */
export const toScheduleRow = (lesson) => ({
    id: lesson.id,
    time: formatTime(lesson.scheduled_started_at),
    name: lesson.center_user.name,
    detail: [
        getLessonBodyPartLabel(lesson),
        lesson.round === 1 ? '신규' : `${lesson.round}회차`,
    ].filter(Boolean).join(' · '),
    isNew: lesson.round === 1,
    hasCheckBadge: Boolean(lesson.journal?.written_at),
    initial: lesson.journal?.written_at ? getNameInitial(lesson.center_user.name) : null,
    state: lessonRowStates[lesson.status],
});

// 끝난 수업의 일지 작업. isUnsent 는 회원에게 아직 보내지 않음. 일지를 함께 받지 않은 수업(journal 없음이 아니라 값이 안 온 것)은 상태를 알 수 없다
export const getJournalAction = (lesson) => {
    const href = `/trainer/lessons/${lesson.id}/journal`;
    const {journal} = lesson;
    if (journal === undefined) return {label: '수업일지 보기', href, isUnsent: false};
    if (journal?.written_at) return {label: '보낸 일지 보기', href, isUnsent: false};
    // 저장만 했거나 보내지 못한 일지. 서버는 둘을 구분해 남기지 않는다
    if (journal?.saved_at) return {label: '회원에게 보내기', href, isUnsent: true};

    return {label: journal?.drafts_count > 0 ? '이어서 작성' : '일지 작성', href: `${href}/new`, isUnsent: true};
};

// schedule: {time, name, detail, initial, isNew, alertBadge, hasCheckBadge, state}, onClick: 행을 눌렀을 때 (수업 상세 시트 열기)
//   initial: 첫 글자 원에 쓰는 글자 (없으면 원을 그리지 않는다)
//   isNew: 회원명 옆 NEW 뱃지, alertBadge: 회원명 옆 빨간 글자 뱃지 ('일지 작성', '확인 필요'), hasCheckBadge: 회원명 옆 체크 표시
//   state: Figma State 속성 (default, selected, disabled)
export default function ScheduleRow({schedule, onClick}) {
    const classNames = stateClassNames[schedule.state];
    const isSelected = schedule.state === 'selected';

    return (
        <button type="button" aria-haspopup="dialog" onClick={onClick} className={`w-full cursor-pointer text-left ${rowClassName} ${classNames.card}`}>
            <span className={`w-[44px] flex-none text-center font-extrabold whitespace-nowrap ${bodySmallClassName} ${classNames.time} dark:text-[color:var(--prot-dark-text-primary)]`}>{schedule.time}</span>
            <span className="h-[36px] w-px flex-none bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-text-primary)]"/>
            {schedule.initial && (
                <span className={`flex size-[34px] flex-none items-center justify-center rounded-[17px] bg-[var(--prot-color-brand-primary)] text-center font-extrabold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]`}>{schedule.initial}</span>
            )}
            {/* Figma 줄 간격: 첫 글자 원이 있는 행(Content 74, 77) 1.99px, 없는 행 2px */}
            <span className={`flex min-w-0 flex-1 flex-col ${schedule.initial ? 'gap-[1.99px]' : 'gap-[2px]'}`}>
                <span className="flex items-center gap-[5.99px]">
                    <span className={`min-w-0 truncate font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{schedule.name}</span>
                    {/* Figma 는 폭 37px 고정에 글자(28px)를 가운데 둔다. 고정 문구라 글자 양옆 4.5px 로 같은 폭을 만든다 */}
                    {schedule.isNew && (
                        <span className={`px-[4.5px] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)] ${badgeClassName}`}>NEW</span>
                    )}
                    {/* 다크 시안의 뱃지 바탕은 카드와 같은 색이라 빨간 글자만 보인다 */}
                    {schedule.alertBadge && (
                        <span className={`px-[8px] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)] ${badgeClassName}`}>{schedule.alertBadge}</span>
                    )}
                    {schedule.hasCheckBadge && (
                        <span className="flex flex-none items-center rounded-[6px] bg-[var(--prot-color-status-success-alpha-10)] px-[8px] py-[3px] dark:bg-[var(--prot-dark-feedback-successSurface)]">
                            <ThemeImg className="flex-none" src="/images/trainer-home/icon_check.svg" darkSrc="/images/trainer-home/icon_check_dark.svg" width={10} height={10} alt=""/>
                        </span>
                    )}
                </span>
                <span className={`truncate font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{schedule.detail}</span>
            </span>
            {/* 고른 행의 화살표는 밝은, 다크 시안 모두 #F54336 이다 */}
            {isSelected
                ? <Img className="flex-none" src="/images/app-common/icon_chevron_right_brand.svg" width={18} height={18} alt=""/>
                : <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>}
        </button>
    );
}

// 로딩 중 일정 행. 기본 모습 카드에 시간(14px 글자, 20px 줄), 구분선, 회원명과 내용(14px 글자, 20px 줄) 자리를 같은 크기의 막대로 그린다 (NEW 뱃지 없는 행 높이)
export function ScheduleRowSkeleton() {
    return (
        <div className={`${rowClassName} ${defaultCardClassName}`}>
            <span className="flex w-[44px] flex-none justify-center">
                <Skeleton className="my-[3px] h-[14px] w-[38px] rounded-[4px]"/>
            </span>
            <span className="h-[36px] w-px flex-none bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-text-primary)]"/>
            <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <Skeleton className="my-[3px] h-[14px] w-[56px] rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[90px] rounded-[4px]"/>
            </span>
        </div>
    );
}
