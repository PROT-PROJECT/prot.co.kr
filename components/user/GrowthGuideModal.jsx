'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
import {primaryTextClassName, secondaryTextClassName} from "@/components/user/GrowthScreenParts";
import {formatNumber} from "@/lib/util/utils";
import {FormatMemberTitle} from "@/enums/types";

const xpRules = [
    {label: '하루 첫 센터 출석', xp: '+10 XP'},
    {label: '2주 연속 달성', xp: '+20 XP'},
    {label: '4주 연속 달성', xp: '+50 XP'},
];

const sectionTitleClassName = `font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`;

const ruleListClassName = `flex flex-col gap-[4px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`;

const noteClassName = `font-medium text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`;

function RuleRow({label, value}) {
    return (
        <li className="flex items-center justify-between gap-[12px] py-[2px]">
            <span className="font-normal whitespace-nowrap">{label}</span>
            <span className="font-semibold whitespace-nowrap">{value}</span>
        </li>
    );
}

export default function GrowthGuideModal({isOpen, onClose, xpTitles}) {
    const titleId = useId();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.65)]"
            labelledBy={titleId}
            panelClassName="flex max-w-[320px] flex-col gap-[20px] rounded-[24px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[20px] pt-[24px] pb-[20px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]"
        >
            <h2 id={titleId} className={`font-bold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>경험치와 칭호</h2>
            <section className="flex flex-col gap-[8px]">
                <h3 className={sectionTitleClassName}>출석으로 얻는 XP</h3>
                <ul className={ruleListClassName}>
                    {xpRules.map(rule => <RuleRow key={rule.label} label={rule.label} value={rule.xp}/>)}
                </ul>
                <p className={noteClassName}>월~일 중 서로 다른 3일에 출석하면 한 주를 달성해요.</p>
            </section>
            <hr className="h-px border-0 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
            <section className="flex flex-col gap-[8px]">
                <h3 className={sectionTitleClassName}>누적 XP별 칭호</h3>
                <ul className={ruleListClassName}>
                    {xpTitles.map(xpTitle => <RuleRow key={xpTitle.title} label={FormatMemberTitle[xpTitle.title]} value={`${formatNumber(xpTitle.threshold)} XP`}/>)}
                </ul>
            </section>
            <button type="button" onClick={onClose} className="flex h-[46px] w-full flex-none cursor-pointer items-center justify-center rounded-[14px] bg-[var(--prot-color-brand-primary)] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[#171717]">확인</button>
        </CenterModal>
    );
}
