'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
import {primaryTextClassName, secondaryTextClassName} from "@/components/user/GrowthScreenParts";
import {formatNumber, formatRewardAmounts, getRequiredDays} from "@/lib/util/utils";
import {FormatMemberTitle} from "@/enums/types";

// 서버 MemberGrowth, PointHistory 의 적립 값
const rewardRules = [
    {label: '하루 첫 인증', point: 100, xp: 10},
    {label: '2주 연속 달성', point: 200, xp: 20},
    {label: '4주 연속 달성', point: 500, xp: 50},
];

const sectionTitleClassName = `font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`;

const ruleListClassName = `flex flex-col gap-[4px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`;

const noteClassName = `font-medium text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`;

// 이름과 값 한 줄 (적립 기준, 칭호 기준)
function RuleRow({label, value}) {
    return (
        <li className="flex items-center justify-between gap-[12px] py-[2px]">
            <span className="font-normal whitespace-nowrap">{label}</span>
            <span className="font-semibold whitespace-nowrap">{value}</span>
        </li>
    );
}

// isPointEnabled: 포인트를 쓰는 지점만 포인트를 적는다
export default function GrowthGuideModal({isOpen, onClose, xpTitles, isPointEnabled}) {
    const titleId = useId();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.65)]"
            labelledBy={titleId}
            panelClassName="flex max-w-[320px] flex-col gap-[16px] rounded-[24px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[20px] pt-[24px] pb-[20px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]"
        >
            <h2 id={titleId} className={`font-bold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>출석과 칭호</h2>
            <section className="flex flex-col gap-[8px]">
                <h3 className={sectionTitleClassName}>누적 출석일별 칭호</h3>
                <ul className={ruleListClassName}>
                    {xpTitles.map((xpTitle, index) => <RuleRow key={xpTitle.title} label={FormatMemberTitle[xpTitle.title]} value={`${formatNumber(getRequiredDays(xpTitle))}일${index === xpTitles.length - 1 ? ' 이상' : ''}`}/>)}
                </ul>
                <p className={noteClassName}>인증한 날은 하루 한 번만 쌓여요.{isPointEnabled && <><br/>포인트를 써도 출석일과 경험치는 유지돼요.</>}</p>
            </section>
            <hr className="h-px border-0 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
            <section className="flex flex-col gap-[8px]">
                <h3 className={sectionTitleClassName}>출석 보상</h3>
                <ul className={ruleListClassName}>
                    {rewardRules.map(rule => <RuleRow key={rule.label} label={rule.label} value={formatRewardAmounts(isPointEnabled ? rule.point : 0, rule.xp, ' · ')}/>)}
                </ul>
                <p className={noteClassName}>월~일 중 3일을 출석하면 한 주를 달성해요.<br/>2·4주째 세 번째 출석에 해당 보너스만 더해요.<br/>4주를 채우거나 한 주를 놓치면 다시 시작해요.</p>
            </section>
            {/* Figma [확인] 글자는 붉은 바탕 위 짙은 글자다 (라이트 #131313, 다크 #171717) */}
            <button type="button" onClick={onClose} className="flex h-[46px] w-full flex-none cursor-pointer items-center justify-center rounded-[14px] bg-[var(--prot-color-brand-primary)] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[#171717]">확인</button>
        </CenterModal>
    );
}
