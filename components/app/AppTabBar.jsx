'use client';

import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import {bottomFadeClassName, fixedBottomClassName} from "@/components/app/commonClassNames";
import {canStartTabTransition, startTabTransition} from "@/lib/util/tabTransition";

// 앱 하단 탭바와 그 뒤 띠. Figma 수정본(12-04) Bottom Navigation (Role=Member/Trainer, Theme=Light/Dark, Selected=탭) 인스턴스
// 회원앱(UserTabBar)과 트레이너앱(TrainerTabBar)이 탭 목록과 탭바 클래스(좌우 여백, 그림자)를 달리해서 쓴다
// 고른 탭은 아이콘 뒤에 76px 폭 분홍 알약(브랜드색 4%, 다크 13%)을 두고 라벨을 브랜드색으로 그린다. 라벨은 10px 다
// 탭은 탭바 폭을 똑같이 나눠 누르는 자리로 쓰고, 알약은 탭 가운데에 둔다 (390 폭에서 Figma 탭 자리와 2px 안쪽으로 맞는다)
// 화면에 고정되는 요소라 PC 에서도 앱 폭(--app-max-width) 안에 가운데 정렬한다
// 선택 아이콘은 다크 시안에서도 같은 그림이라 다크 파일이 없다
// 탭을 누르면 Figma 프로토타입처럼 두 화면이 겹치며 바뀐다 (lib/util/tabTransition). 새 탭으로 열기(Ctrl, Shift 클릭)와 전환을 쓸 수 없을 때는 Link 가 그대로 옮긴다

const itemClassName = 'relative flex h-[54px] min-w-0 flex-1 flex-col items-center justify-center gap-px pt-[6px] pb-[7px]';

// 고른 탭의 알약 바탕. 아이콘과 라벨이 알약 위에 그려지게 둘 다 relative 다
// 트레이너앱 탭 칸(68px)보다 넓어서 이웃 탭 위로 나오는 부분이 그 탭의 누르기를 막지 않게 한다
const selectedItemClassName = 'before:pointer-events-none before:absolute before:inset-y-0 before:left-1/2 before:w-[76px] before:-translate-x-1/2 before:rounded-[100px] before:bg-[var(--prot-color-brand-primary-alpha-4)] dark:before:bg-[var(--prot-color-brand-primary-alpha-13)]';

const labelClassName = 'relative w-full text-center font-semibold whitespace-nowrap text-[10px] leading-[12px] tracking-[-0.1px]';

const otherLabelColorClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const selectedLabelColorClassName = 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]';

// Figma 아이콘 자리는 28px 이고, 회원 아이콘처럼 그림이 오른쪽으로 넘치는 것은 자리 왼쪽에 맞춰 넘치게 둔다
const iconBoxClassName = 'relative size-[28px] flex-none';

const iconClassName = 'absolute top-0 left-0 max-w-none';

// tabItems: [{key, label, href, icon, darkIcon, selectedIcon, iconWidth, selectedIconWidth}] (아이콘 폭을 비우면 28)
// selectedTabKey: 지금 화면의 탭 (tabItems 의 key), className: 앱마다 다른 탭바 좌우 여백과 그림자
export default function AppTabBar({tabItems, selectedTabKey, className = ''}) {
    const router = useRouter();
    const pathname = usePathname();

    const moveToTab = (event, href) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!canStartTabTransition()) return;

        event.preventDefault();
        startTabTransition(() => router.push(href));
    };

    return (
        <>
            {/* Figma shadow. 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다 */}
            <div className={`pointer-events-none h-[calc(120px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}/>
            {/* 탭바 그림자는 Figma Fill + Shadow(0 8px 40px 검정 12%)이고, 트레이너앱은 바깥 그림자 두 겹이 더 있다 (TrainerTabBar className). 다크 시안도 같은 그림자다 */}
            {/* 아주 좁은 화면(330px 아래)에서 끝 탭의 알약이 둥근 끝 밖으로 나오지 않게 Figma Glass Effect 처럼 탭바 안으로 자른다 (그림자는 잘리지 않는다) */}
            <nav className={`fixed right-[15px] bottom-[calc(29px+env(safe-area-inset-bottom))] left-[15px] mx-auto flex max-w-[calc(var(--app-max-width)_-_30px)] items-center overflow-hidden rounded-[296px] bg-[var(--prot-color-surface-default)] py-[4px] shadow-[0px_8px_40px_0px_rgba(0,0,0,0.12)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
                {tabItems.map(item => {
                    // 탭의 첫 화면에서 고른 탭은 누를 곳이 없는 표시다. 하위 화면(회원권 정보, 루틴 확인)에서 고른 탭은 그 탭의 첫 화면으로 가는 링크다 (Figma 루틴확인의 홈 탭 연결)
                    if (item.key === selectedTabKey && pathname === item.href) {
                        return (
                            <div key={item.key} className={`${itemClassName} ${selectedItemClassName}`} aria-current="page">
                                <span className={iconBoxClassName}>
                                    <Img className={iconClassName} src={item.selectedIcon} width={item.selectedIconWidth ?? 28} height={28} alt=""/>
                                </span>
                                <span className={`${labelClassName} ${selectedLabelColorClassName}`}>{item.label}</span>
                            </div>
                        );
                    }

                    const isSelected = item.key === selectedTabKey;

                    // 하위 화면에서 고른 탭은 지금 화면 자체가 아니라 지금 있는 탭이라 aria-current 를 true 로 알린다 (스크린리더가 지금 탭을 읽는다)
                    return (
                        <Link key={item.key} href={item.href} onClick={event => moveToTab(event, item.href)} aria-current={isSelected ? 'true' : undefined} className={`${itemClassName} cursor-pointer ${isSelected ? selectedItemClassName : ''}`}>
                            <span className={iconBoxClassName}>
                                {isSelected ? (
                                    <Img className={iconClassName} src={item.selectedIcon} width={item.selectedIconWidth ?? 28} height={28} alt=""/>
                                ) : (
                                    <ThemeImg className={iconClassName} src={item.icon} darkSrc={item.darkIcon} width={item.iconWidth ?? 28} height={28} alt=""/>
                                )}
                            </span>
                            <span className={`${labelClassName} ${isSelected ? selectedLabelColorClassName : otherLabelColorClassName}`}>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </>
    );
}
