'use client';

import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import {bottomFadeClassName, fixedBottomClassName} from "@/components/app/commonClassNames";
import {canStartTabTransition, startTabTransition} from "@/lib/util/tabTransition";

const itemClassName = 'relative flex h-[54px] min-w-0 flex-1 flex-col items-center justify-center gap-px pt-[6px] pb-[7px]';

const selectedItemClassName = 'before:pointer-events-none before:absolute before:inset-y-0 before:left-1/2 before:w-[76px] before:-translate-x-1/2 before:rounded-[100px] before:bg-[var(--prot-color-brand-primary-alpha-4)] dark:before:bg-[var(--prot-color-brand-primary-alpha-13)]';

const labelClassName = 'relative w-full text-center font-semibold whitespace-nowrap text-[10px] leading-[12px] tracking-[-0.1px]';

const otherLabelColorClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const selectedLabelColorClassName = 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]';

const iconBoxClassName = 'relative size-[28px] flex-none';

const iconClassName = 'absolute top-0 left-0 max-w-none';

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
            <div className={`pointer-events-none h-[calc(120px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}/>
            <nav className={`fixed right-[15px] bottom-[calc(29px+env(safe-area-inset-bottom))] left-[15px] mx-auto flex max-w-[calc(var(--app-max-width)_-_30px)] items-center overflow-hidden rounded-[296px] bg-[var(--prot-color-surface-default)] py-[4px] shadow-[0px_8px_40px_0px_rgba(0,0,0,0.12)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
                {tabItems.map(item => {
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
