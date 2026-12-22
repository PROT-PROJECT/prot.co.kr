'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import CountBadge, {countBadgeShapeClassName} from "@/components/app/CountBadge";
import Skeleton from "@/components/app/Skeleton";
import useDragScroll from "@/hooks/useDragScroll";

// 알림 화면 본문. Figma 알림_회원(1:6366), 다크(31:25507)
// 트레이너앱 알림_트레이너(1:10847), 다크(31:27089)도 좌표, 색, 컴포넌트가 같고 문구만 달라서 이 부품을 같이 쓴다
// 분류 칩은 Figma 연결이 없지만 선택, 비선택 모습이 모두 있어서 눌러 고를 수 있게 한다. 고른 칩은 주소(?category=)에 둔다
// 회원앱, 트레이너앱 알림(AppNotificationBoard)이 이 파일의 머리줄, 칩 줄, 다가오는 일정, 날짜 묶음, 알림 카드를 그 앱의 알림 API 값으로 그린다

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';
const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 날짜 묶음 제목 (오늘, 지난 날)
const groupTitleClassName = `pl-[8px] font-extrabold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`;

// 날짜 묶음 자리. 오늘 제목 아래 4px, 지난 날 제목 아래 7px 에 카드 목록이 온다
const todaySectionClassName = 'mt-[27px] px-[20px]';
const pastSectionClassName = 'mt-[21px] px-[20px]';
const todayListClassName = 'mt-[4px] flex flex-col gap-[8px]';
const pastListClassName = 'mt-[7px] flex flex-col gap-[8px]';

// 오늘 제목 옆 개수 원의 바깥 여백. 원은 메시지 목록 안 읽은 개수와 같은 CountBadge 다 (Figma 는 높이 22px 에 제목 글자와 0.5px 겹쳤지만 사용자 지시 11-23 으로 줄이고 띄웠다)
// 원(18px)이 제목 줄 높이(20px) 가운데에 오게 위를 1px 띄운다
const countBadgeClassName = 'mt-[1px] ml-[4px]';

// 분류 칩. Figma 선택 칩은 테두리가 없고 나머지는 1px 테두리라, 고를 때 크기가 바뀌지 않게 선택 칩은 투명 테두리로 둔다
// 개수는 API 값이라 칩 폭을 고정하지 않는다. 글자 왼쪽 여백은 Figma 칩에서 가장 많이 나온 11px 이다
// 오른쪽은 Figma 첫 칩 값 5px 이면 개수가 칩 끝에 붙어 보여 왼쪽과 같은 11px 로 늘렸다 (사용자 지시 11-23)
// Figma 이벤트 칩만 높이가 28px 이라 나머지 칩의 34px 로 맞춘다
// 칩 줄이 화면 폭을 넘으면(개수가 두 자리인 좁은 폰) 줄을 바꾸지 않고 가로로 스크롤한다. 스크롤 막대는 숨긴다 (사용자 지시 11-23)
const chipClassName = 'flex flex-none cursor-pointer items-center gap-[5px] rounded-[100px] border py-[6px] px-[11px] whitespace-nowrap';
const selectedChipClassName = 'border-transparent bg-[var(--prot-color-text-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]';
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 알림 카드 아이콘. 일정 아이콘은 다크 시안에서도 같은 그림이다
const notificationIcons = {
    calendar: {src: '/images/user-notifications/icon_calendar.svg', darkSrc: '/images/user-notifications/icon_calendar.svg'},
    bell: {src: '/images/user-notifications/icon_bell.svg', darkSrc: '/images/user-notifications/icon_bell_dark.svg'},
};

// 알림 카드 (PROT / Card / Patterns, Kind=Schedule 27, Notice 28, Content 29, Notice 30). 제목은 Figma 수정본 대로 SemiBold 다. 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있다
// 높이는 Figma 의 66px 를 최소로 두고, 안내 문구가 여러 줄이면 그만큼 늘어난다 (위 13px, 아래 11px, 테두리 1px 씩. 한 줄 알림은 66px 그대로다)
const notificationCardClassName = 'relative flex min-h-[66px] items-start gap-[var(--prot-shared-itemspacing-7,7px)] rounded-[var(--prot-shared-cornerradius-12,12px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[13px] pr-[21px] pb-[11px] pl-[15px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const notificationIconBoxClassName = 'flex size-[37.996px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)]';

// 다가오는 일정 (PROT / Card / Patterns, Kind=Schedule 50, State=Selected). 다크 시안은 그림자가 없다
const upcomingSectionClassName = 'mx-[20px] mt-[8px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] pt-[10px] pr-[14px] pb-[17px] pl-[14px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none';

const upcomingTitleClassName = `ml-[1px] font-extrabold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${captionClassName}`;

// 다가오는 일정 줄(날짜, 이름, 바로가기). Figma 는 줄 전체가 한 덩어리(Frame 2147225721)라 링크를 걸 때도 줄 전체에 건다
const upcomingRowClassName = 'mt-[7px] flex items-center justify-between';

const upcomingSummaryClassName = 'flex min-w-0 flex-1 items-center gap-[var(--prot-shared-itemspacing-10,10px)]';

const upcomingDateBoxClassName = 'flex h-[44px] w-[46px] flex-none flex-col items-center justify-center rounded-[var(--prot-shared-cornerradius-12,12px)]';

// Figma 는 153px 칸에서 말줄임한다. 좁은 화면에서는 그보다 줄어든다
const upcomingTextColumnClassName = `flex max-w-[153px] min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-3,3px)] ${bodySmallClassName}`;

// 바로가기 (Figma Badge Kind=Primary, Size=Small). Figma 수정본은 글자가 Label small SemiBold(12px), 크기 58x32 다. 고정 문구라 Figma 폭을 그대로 쓴다
const upcomingBadgeClassName = `flex h-[32px] w-[58px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${labelSmallClassName}`;

// 머리줄 (뒤로가기, 제목, 모두 읽음)
// fallbackHref: 돌아갈 기록이 없을 때 뒤로가기가 가는 주소 (이 화면으로 오는 연결이 있는 홈)
// onReadAll: 모두 읽음을 눌렀을 때 부르는 함수, isReadAllDisabled: 모두 읽음을 누를 수 없는지 (읽음 요청 중)
export function NotificationHeader({fallbackHref, onReadAll, isReadAllDisabled = false}) {
    return (
        // 모두 읽음이 오른쪽 12.34px 에 있어서 양옆 여백을 같게 두고 뒤로가기를 Figma 자리(x 20)로 민다
        <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[12.34px] pt-[8.33px]">
            <BackButton fallbackHref={fallbackHref} className="mt-[1.67px] ml-[7.66px]"/>
            <h1 className={`font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>알림</h1>
            <button type="button" onClick={onReadAll} disabled={isReadAllDisabled} className={`relative mt-[2.67px] cursor-pointer justify-self-end font-semibold before:absolute before:-inset-x-[4px] before:-top-[12px] before:-bottom-[8px] whitespace-nowrap disabled:cursor-default ${bodySmallClassName} ${secondaryTextClassName}`}>모두 읽음</button>
        </header>
    );
}

// 분류 칩 줄. categories: [{key, label, count}], selectedKey: 고른 칩 key, onSelectCategory: 칩을 눌렀을 때 그 key 로 부른다
// isCountLoading: 개수를 받기 전이면 개수 자리를 막대로 그린다 (글자 12px, 줄 18px)
export function NotificationChipList({categories, selectedKey, onSelectCategory, isCountLoading = false}) {
    const dragScrollRef = useDragScroll();

    return (
        <div ref={dragScrollRef} aria-busy={isCountLoading || undefined} className="mt-[15.67px] flex gap-[6px] overflow-x-auto px-[20px] scrollbar-hidden">
            {categories.map(category => {
                const isSelected = category.key === selectedKey;
                return (
                    <button key={category.key} type="button" aria-pressed={isSelected} onClick={() => onSelectCategory(category.key)} className={`${chipClassName} ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                        <span className={`${bodySmallClassName} ${isSelected ? 'font-extrabold' : `font-semibold ${secondaryTextClassName}`}`}>{category.label}</span>
                        {isCountLoading ? (
                            <Skeleton className="my-[3px] h-[12px] w-[8px] rounded-[2px]"/>
                        ) : (
                            <span className={`font-bold ${captionClassName} ${isSelected ? '' : tertiaryTextClassName}`}>{category.count}</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

// 다가오는 일정. upcomingSchedule: {month, day, name, detail}
// href: 줄을 누르면 갈 주소 (회원앱 마이피티, 트레이너앱 회원정보)
// onClick: 누를 때 먼저 할 일 (트레이너앱은 다른 센터 수업이면 이동을 막고 센터를 바꾼 뒤 간다. TrainerUpcomingScheduleSection)
export function UpcomingScheduleSection({upcomingSchedule, href, onClick}) {
    return (
        <section className={upcomingSectionClassName}>
            <h2 className={upcomingTitleClassName}>다가오는 일정</h2>
            {/* 줄 전체가 링크라 바로가기는 버튼이 아니라 모양만 그린다 */}
            <Link href={href} onClick={onClick} className={upcomingRowClassName}>
                <div className={upcomingSummaryClassName}>
                    <span className={`${upcomingDateBoxClassName} bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)]`}>
                        <span className={`font-bold whitespace-nowrap dark:text-[color:var(--prot-dark-text-on-brand-contrast)] ${captionClassName}`}>{upcomingSchedule.month}</span>
                        <span className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] dark:text-[color:var(--prot-dark-background-main)]">{upcomingSchedule.day}</span>
                    </span>
                    <span className={upcomingTextColumnClassName}>
                        <span className={`truncate font-extrabold ${primaryTextClassName}`}>{upcomingSchedule.name}</span>
                        <span className={`truncate font-normal ${secondaryTextClassName}`}>{upcomingSchedule.detail}</span>
                    </span>
                </div>
                <span className={upcomingBadgeClassName}>바로가기</span>
            </Link>
        </section>
    );
}

// 다가오는 일정을 받기 전 자리. 제목과 바로가기 모양은 그대로 두고 날짜 상자, 이름(14px, 줄 20px), 날짜와 장소(14px, 줄 20px)를 같은 크기의 상자로 그린다
export function UpcomingScheduleSkeleton() {
    return (
        <section aria-busy="true" className={upcomingSectionClassName}>
            <h2 className={upcomingTitleClassName}>다가오는 일정</h2>
            <div className={upcomingRowClassName}>
                <div className={upcomingSummaryClassName}>
                    <Skeleton className={upcomingDateBoxClassName}/>
                    <div className={upcomingTextColumnClassName}>
                        <Skeleton className="my-[3px] h-[14px] w-[90px] max-w-full rounded-[4px]"/>
                        <Skeleton className="my-[3px] h-[14px] w-[140px] max-w-full rounded-[4px]"/>
                    </div>
                </div>
                <span className={upcomingBadgeClassName}>바로가기</span>
            </div>
        </section>
    );
}

// 오늘 받은 알림 묶음. count: 제목 옆 개수(오늘 읽지 않은 수), children: 알림 카드(NotificationCard). 개수가 0 이면 원을 그리지 않는다
export function NotificationTodaySection({count, children}) {
    return (
        <section className={todaySectionClassName}>
            <div className="flex items-start">
                <h2 className={groupTitleClassName}>오늘</h2>
                {count > 0 && <CountBadge count={count} className={countBadgeClassName}/>}
            </div>
            <ul className={todayListClassName}>
                {children}
            </ul>
        </section>
    );
}

// 지난 날 받은 알림 묶음. children: 알림 카드(NotificationCard)
export function NotificationPastSection({children}) {
    return (
        <section className={pastSectionClassName}>
            <h2 className={groupTitleClassName}>지난 날</h2>
            <ul className={pastListClassName}>
                {children}
            </ul>
        </section>
    );
}

// 알림 카드. 제목은 한 줄로 말줄임하고, 안내 문구는 Figma 의 한 줄 말줄임과 달리 줄을 바꿔 모두 보여준다. 날짜와 시각은 줄지 않는다
// 이용 종료 안내처럼 긴 안내가 잘리면 뒷부분(헬스장 정보 삭제 예정)을 앱에서 읽을 곳이 없었다 (사용자 지시 12-15)
// Figma 는 안내 문구와 시각 사이를 가운뎃점으로 이었지만, 가운뎃점 없이 시각을 카드 오른쪽 아래(안내 문구가 여러 줄이면 마지막 줄 오른쪽 끝)에 둔다. 안내 문구가 남은 폭을 채운다 (사용자 지시 11-27, 12-15)
// 누르면 갈 주소(href)가 있는 알림은 카드 전체가 링크다. Figma 연결은 없고 푸시를 누를 때와 같은 화면으로 간다 (정해야할것 연동-30)
// notification: {icon(calendar, bell), title, message, date(지난 날 알림만, 없으면 null), time, href(누르면 갈 주소, 없으면 null)}
//   icon: calendar(일정, 수업 일지), bell(공지). date 가 있는 알림은 날짜와 시각을 2px 띄워 그린다
// isUnread: 읽지 않은 알림 점을 그릴지, onOpen: 링크 카드를 누를 때 먼저 할 일 (읽지 않은 알림을 읽음으로 바꾼다. 트레이너앱은 다른 센터 화면이면 이동을 막고 그 센터를 고른 뒤 간다, TrainerNotificationCard. 없으면 undefined)
export function NotificationCard({notification, isUnread, onOpen}) {
    const icon = notificationIcons[notification.icon];

    const content = (
        <>
            <span className={`${notificationIconBoxClassName} bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]`}>
                <ThemeImg className="flex-none" src={icon.src} darkSrc={icon.darkSrc} width={18.004} height={18.004} alt=""/>
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
                <p className={`truncate pr-[6px] font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{notification.title}</p>
                <p className="flex items-end gap-[var(--prot-shared-itemspacing-4,4px)] font-normal">
                    <span className={`min-w-0 flex-1 ${bodySmallClassName} ${secondaryTextClassName}`}>{notification.message}</span>
                    {/* 시각은 caption 글자 크기에 안내 문구와 같은 줄 높이(20px)를 줘서, 한 줄 알림은 전처럼 줄 가운데에, 여러 줄 알림은 마지막 줄에 놓인다 */}
                    <span className={`flex flex-none gap-[var(--prot-shared-itemspacing-2,2px)] whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${tertiaryTextClassName}`}>
                        {notification.date && <span>{notification.date}</span>}
                        <span>{notification.time}</span>
                    </span>
                </p>
            </div>
            {/* 읽지 않은 점은 Figma 대로면 카드 세로 가운데지만, 오른쪽 아래 시각과 붙어보여서 제목 줄 가운데로 올린다. 제목이 길어도 점과 닿지 않게 제목 오른쪽을 6px 비운다 (사용자 지시 11-27 의 시각 자리 변경에 따름) */}
            {isUnread && (
                <span className="absolute top-[23px] right-[15px] size-[7px] -translate-y-1/2 rounded-[var(--prot-shared-cornerradius-7,7px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
            )}
        </>
    );

    return (
        <li>
            {notification.href === null ? (
                <div className={notificationCardClassName}>{content}</div>
            ) : (
                <Link href={notification.href} onClick={onOpen} className={notificationCardClassName}>{content}</Link>
            )}
        </li>
    );
}

// 알림 카드를 받기 전 자리. 카드 틀은 그대로 두고 아이콘 상자, 제목(14px, 줄 20px), 안내 문구와 시각 줄(14px, 줄 20px)을 같은 크기의 상자로 그린다
function NotificationCardSkeleton() {
    return (
        <li className={notificationCardClassName}>
            <Skeleton className={notificationIconBoxClassName}/>
            <div className="flex min-w-0 flex-1 flex-col">
                <Skeleton className="my-[3px] h-[14px] w-[130px] max-w-full rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[200px] max-w-full rounded-[4px]"/>
            </div>
        </li>
    );
}

// 알림 목록을 받기 전 자리. Figma 처럼 오늘 2개, 지난 날 2개를 그린다. 묶음 제목은 그대로 두고 오늘 개수 원(CountBadge, 18px)을 같은 크기의 원으로 그린다
const skeletonCardIds = [1, 2];

export function NotificationListSkeleton() {
    return (
        <div aria-busy="true">
            <section className={todaySectionClassName}>
                <div className="flex items-start">
                    <h2 className={groupTitleClassName}>오늘</h2>
                    <Skeleton className={`${countBadgeClassName} ${countBadgeShapeClassName} w-[18.004px]`}/>
                </div>
                <ul className={todayListClassName}>
                    {skeletonCardIds.map(cardId => <NotificationCardSkeleton key={cardId}/>)}
                </ul>
            </section>
            <section className={pastSectionClassName}>
                <h2 className={groupTitleClassName}>지난 날</h2>
                <ul className={pastListClassName}>
                    {skeletonCardIds.map(cardId => <NotificationCardSkeleton key={cardId}/>)}
                </ul>
            </section>
        </div>
    );
}
