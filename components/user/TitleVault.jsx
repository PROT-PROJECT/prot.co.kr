'use client';

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {
    GrowthScreenHeader,
    captionClassName,
    growthBottomBarClassName,
    growthBottomButtonClassName,
    growthCardClassName,
    growthScreenClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/user/GrowthScreenParts";
import TitleNameplate from "@/components/user/TitleNameplate";
import useGrowthQuery, {growthQueryKey} from "@/hooks/useGrowthQuery";
import growthApi from "@/lib/api/growthApi";
import {showConfirm} from "@/lib/util/dialog";
import {formatNumber, getDirectionParticle, getRequiredDays, getTitleDays} from "@/lib/util/utils";
import {FormatMemberTitle} from "@/enums/types";

const mainClassName = 'px-[20px] pb-[calc(100px+env(safe-area-inset-bottom))]';

const selectedRowClassName = 'border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-brand-subtle)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)]';

const accentTextClassName = 'font-semibold text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]';

export default function TitleVault() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const {data: growth, isLoading, isError} = useGrowthQuery();
    const [selectedTitle, setSelectedTitle] = useState(null);

    const changeMutation = useMutation({
        mutationFn: () => growthApi.updateRepresentativeTitle({representative_title: selectedTitle}),
        onSuccess: async (res) => {
            queryClient.setQueryData(growthQueryKey, res.data.data);
            setSelectedTitle(null);
            const isGoingToMypage = await showConfirm({title: '대표 칭호를 바꿨어요', description: '마이에 선택한 칭호를 표시해요.\n새 칭호를 얻어도 그대로 유지돼요.', cancelLabel: '닫기', confirmLabel: '마이로 이동'});
            if (isGoingToMypage) router.push('/mypage');
        },
    });

    // 아직 못 얻은 칭호를 누르면 남은 출석일을 알려 준다
    const showLockedTitle = (title) => showConfirm({
        title: `${FormatMemberTitle[title.title]}까지 ${formatNumber(getRequiredDays(title) - getTitleDays(growth))}일`,
        description: `지금까지 ${formatNumber(getTitleDays(growth))}일 출석했어요.\n${formatNumber(getRequiredDays(title))}일을 채우면 이 칭호를 쓸 수 있어요.`,
        cancelLabel: null, confirmLabel: '확인',
    });

    return (
        <div className={growthScreenClassName}>
            <GrowthScreenHeader
                title="칭호 보관함"
                titleClassName={`font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}
                fallbackHref="/mypage/growth"
                paddingTopClassName="pt-[9px]"
            />

            {/* 실패 문구는 axiosInstance 가 알림으로 띄운다. 머리줄의 뒤로가기로 나갈 수 있다 */}
            {isError ? null : isLoading ? <TitleVaultSkeleton/> : (
                <>
                    <main className={mainClassName}>
                        <div className="mt-[18px] flex items-center justify-between gap-[12px] pr-[3px] pl-[5px]">
                            <h2 className={`font-bold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>모은 칭호</h2>
                            <p className={`whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${accentTextClassName}`}>{`${growth.earned_title_count} / ${growth.title_count}개`}</p>
                        </div>
                        {growth.representative_title !== null && (
                            <p className={`mt-[6px] ml-[5px] flex gap-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>
                                <span>대표 칭호</span>
                                <span className={`font-semibold ${primaryTextClassName}`}>{FormatMemberTitle[growth.representative_title]}</span>
                            </p>
                        )}

                        {[{label: '획득한 칭호', isEarned: 1}, {label: '다음 칭호', isEarned: 0}].map(section => {
                            const titles = growth.xp_titles.filter(title => title.is_earned === section.isEarned);

                            return titles.length === 0 ? null : (
                                <section key={section.label} className="mt-[22px] first-of-type:mt-[13px]">
                                    <h3 className={`ml-[5px] font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{section.label}</h3>
                                    <TitleList titles={titles} representativeTitle={growth.representative_title} selectedTitle={selectedTitle} onSelect={setSelectedTitle} onSelectLocked={showLockedTitle}/>
                                </section>
                            );
                        })}
                    </main>
                    <div className={`${growthBottomBarClassName} pb-[calc(28px+env(safe-area-inset-bottom))]`}>
                        <button type="button" onClick={() => changeMutation.mutate()} disabled={selectedTitle === null || changeMutation.isPending} className={`rounded-[26px] ${growthBottomButtonClassName}`}>
                            {selectedTitle === null ? '대표 칭호 변경' : `${FormatMemberTitle[selectedTitle]}${getDirectionParticle(FormatMemberTitle[selectedTitle])} 변경`}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

function TitleList({titles, representativeTitle, selectedTitle, onSelect, onSelectLocked}) {
    const rows = titles.map(title => {
        const isRepresentative = title.title === representativeTitle;
        const isSelected = title.title === selectedTitle;
        const isEarned = title.is_earned === 1;

        return (
            <li key={title.title}>
                {/* 테두리가 있어서 Figma 안쪽 여백(14px, 8px)에서 테두리 1px 을 뺀다 */}
                <button
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isRepresentative}
                    onClick={() => (isEarned ? onSelect(title.title) : onSelectLocked(title))}
                    className={`flex h-[62px] w-full cursor-pointer items-center justify-between gap-[12px] rounded-[18px] px-[13px] py-[7px] text-left disabled:cursor-default ${isSelected ? selectedRowClassName : growthCardClassName}`}
                >
                    <TitleNameplate title={title.title}/>
                    <span className={`flex min-w-0 flex-1 flex-col items-end gap-[3px] text-right whitespace-nowrap ${captionClassName}`}>
                        <TitleStatus isEarned={isEarned} isSelected={isSelected} isRepresentative={isRepresentative}/>
                        <span className={`font-medium ${secondaryTextClassName}`}>{`${formatNumber(getRequiredDays(title))}일 출석`}</span>
                    </span>
                </button>
            </li>
        );
    });

    return <ul className="mt-[6px] flex flex-col gap-[6px]">{rows}</ul>;
}

// 고른 줄과 지금 대표 칭호 줄만 굵게 (Figma 칭호 보관함 1030:3289)
function TitleStatus({isEarned, isSelected, isRepresentative}) {
    const weightClassName = isSelected || isRepresentative ? 'font-semibold' : 'font-normal';
    const label = isSelected ? '선택됨' : isEarned ? '획득' : '미획득';

    return <span className={`${weightClassName} ${secondaryTextClassName}`}>{label}</span>;
}

// 받는 동안 자리. 제목 줄과 칭호 행 일곱 개를 같은 자리와 크기로 그린다
function TitleVaultSkeleton() {
    return (
        <main aria-busy="true" className={mainClassName}>
            <Skeleton className="mt-[22px] h-[24px] w-[96px] rounded-[6px]"/>
            <Skeleton className="mt-[13px] h-[14px] w-[220px] rounded-[4px]"/>
            <div className="mt-[16px] flex flex-col gap-[6px]">
                {[1, 2, 3, 4, 5, 6, 7].map(key => <Skeleton key={key} className="h-[62px] w-full rounded-[18px]"/>)}
            </div>
        </main>
    );
}
