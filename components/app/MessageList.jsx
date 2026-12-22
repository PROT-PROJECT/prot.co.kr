import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import CountBadge from "@/components/app/CountBadge";
import Skeleton from "@/components/app/Skeleton";

// 메시지 대화 목록 화면 본문. Figma 메시지 · 대화 목록(1:6499), 다크(31:25640)
// 트레이너앱 메시지 · 회원 대화 목록(1:10980), 다크(31:27222)도 머리줄, 행 높이, 글자 자리, 색이 같고 행 왼쪽 프로필만 없어서 이 부품을 같이 쓴다
// 회원앱 대화 목록(components/user/UserConversationList)과 트레이너앱 대화 목록(components/trainer/TrainerConversationList)은 MessageListLayout 안에 API 로 받은 대화를 MessageListRow 로 그린다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// Figma 뒤로가기 아이콘은 24px 이지만 BackButton 이 22px 이라 아이콘 가운데를 Figma 자리에 맞춘다
// 행 안 글자 자리는 두 행이 0.4 ~ 0.9px 씩 달라서 첫 행 값으로 맞춘다

const rowClassName = 'flex h-[80.576px] items-start border-b-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[3.65px] pl-[3.99px] dark:border-[var(--prot-dark-border-default)]';

const avatarClassName = 'mt-[14px] flex size-[51.996px] flex-none items-center justify-center rounded-[25.998px]';

// 이름과 마지막 메시지 칸. 프로필이 없으면 글자가 행 왼쪽 5.99px 에서 시작한다
const getTextColumnClassName = (hasAvatar) => `mr-[11.99px] flex min-w-0 flex-1 flex-col ${hasAvatar ? 'ml-[14.01px]' : 'ml-[2px]'}`;

// 머리줄과 목록 자리. children 에 행(MessageListRow), 스켈레톤, 빈 안내를 넣는다
// fallbackHref: 돌아갈 기록이 없을 때 뒤로가기가 가는 주소
export function MessageListLayout({fallbackHref, children}) {
    return (
        <div>
            {/* 제목은 Figma 에서 화면 가운데보다 0.77px 오른쪽에 있다. 뒤로가기 아이콘 가운데는 (30, 26) 이다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[2.87px]"/>
                <h1 className="relative left-[0.77px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">메시지</h1>
            </header>

            <main className="mt-[17.87px] pr-[19.99px] pl-[20.01px]">
                {children}
            </main>
        </div>
    );
}

// 대화 한 행. href: 대화 화면 주소, hasAvatar: 행 왼쪽 프로필(이름 첫 글자)을 그리는지 (트레이너앱 시안에는 없다)
// initial: 프로필 글자 (프로필을 그릴 때만 쓴다), name: 상대 이름, lastMessage: 마지막 메시지, time: 마지막 메시지 시각, unreadCount: 읽지 않은 개수
export function MessageListRow({href, hasAvatar = true, initial, name, lastMessage, time, unreadCount}) {
    return (
        <li>
            <Link href={href} className={`cursor-pointer ${rowClassName}`}>
                {/* 프로필 (PROT / Controls / Patterns, Kind=Avatar) */}
                {hasAvatar && (
                    <span className={`${avatarClassName} bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{initial}</span>
                )}
                {/* 이름과 마지막 메시지는 한 줄로 말줄임한다 */}
                <span className={getTextColumnClassName(hasAvatar)}>
                    <span className="mt-[17.28px] truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{name}</span>
                    <span className="mt-[0.43px] truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{lastMessage}</span>
                </span>
                <span className="flex flex-none flex-col items-end">
                    <span className="mt-[18.14px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{time}</span>
                    {/* 다 읽은 대화는 읽지 않은 개수를 그리지 않는다 */}
                    {unreadCount > 0 && <CountBadge count={unreadCount} className="mt-[4.71px] mr-[0.35px]"/>}
                </span>
            </Link>
        </li>
    );
}

// 로딩 중 행 자리. Figma 처럼 두 행을 그린다. 읽지 않은 개수는 대화마다 있거나 없어서 그리지 않는다 (행 높이가 고정이라 아래가 움직이지 않는다)
// 글자 줄은 글자 크기만큼의 상자에 줄 높이와의 차이를 위아래 여백으로 준다 (이름 16/24, 마지막 메시지 14/20, 시각 12/18)
const skeletonRowIds = [1, 2];

export function MessageListSkeleton({hasAvatar = true}) {
    return (
        <ul aria-busy="true">
            {skeletonRowIds.map(rowId => (
                <li key={rowId} className={rowClassName}>
                    {hasAvatar && <Skeleton className={avatarClassName}/>}
                    <div className={getTextColumnClassName(hasAvatar)}>
                        <div className="mt-[17.28px] py-[4px]">
                            <Skeleton className="h-[16px] w-[110px] rounded-[4px]"/>
                        </div>
                        <div className="mt-[0.43px] py-[3px]">
                            <Skeleton className="h-[14px] w-[170px] max-w-full rounded-[4px]"/>
                        </div>
                    </div>
                    <div className="mt-[18.14px] flex-none py-[3px]">
                        <Skeleton className="h-[12px] w-[44px] rounded-[4px]"/>
                    </div>
                </li>
            ))}
        </ul>
    );
}
