'use client';

import {useState} from "react";
import {redirect} from "next/navigation";
import ThemeImg from "@/components/ThemeImg";
import CenterAgreementModal from "@/components/app/CenterAgreementModal";
import CenterDetailSheet from "@/components/app/CenterDetailSheet";
import Skeleton from "@/components/app/Skeleton";
import useExitFlow from "@/hooks/useExitFlow";
import useGoBack from "@/hooks/useGoBack";
import useMapCenterQuery from "@/hooks/useMapCenterQuery";
import useSelectCenterMutation from "@/hooks/useSelectCenterMutation";

const imagePath = '/images/user-sign-up-flow';

const buttonClassName = 'flex h-[42px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export function CenterMapCardView({center, isSheetOpen = false, onOpenSheet, fallbackHref}) {
    const goBackToList = useGoBack(fallbackHref);

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(13.14px+env(safe-area-inset-bottom))] mx-auto flex max-w-[var(--app-max-width)] flex-col items-center px-[14px]">
            <button type="button" onClick={goBackToList} className="pointer-events-auto relative touch-target mb-[12px] flex h-[40px] w-[117px] cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-6,6px)] rounded-[100px] bg-[var(--prot-color-text-primary)] px-[14px] py-[var(--prot-shared-paddingtop-10,10px)] drop-shadow-[0px_6px_8px_rgba(18,18,18,0.35)] dark:border dark:border-[#606060] dark:bg-[#131313] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src={`${imagePath}/icon_list.svg`} darkSrc={`${imagePath}/icon_list_dark.svg`} width={13} height={13} alt=""/>
                <span className="text-center font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-surface-default)] dark:text-[color:var(--prot-dark-text-primary)]">리스트로 보기</span>
            </button>
            <div aria-busy={center ? undefined : 'true'} className="pointer-events-auto flex w-full flex-col gap-[var(--prot-shared-itemspacing-10,10px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] p-[14.143px] drop-shadow-[0px_14px_20px_rgba(18,18,18,0.22)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]">
                <div className="flex items-center gap-[var(--prot-shared-itemspacing-12,12px)]">
                    <span className="flex size-[50px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-brand-primary)] p-[14px] dark:bg-[var(--prot-dark-brand-primary)]">
                        <ThemeImg className="flex-none" src={`${imagePath}/icon_dumbbell.svg`} darkSrc={`${imagePath}/icon_dumbbell_dark.svg`} width={22} height={22} alt=""/>
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-3,3px)]">
                        {center ? (
                            <>
                                <p className="wrap-anywhere font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{center.name}</p>
                                {center.distance !== null && (
                                    <p className="flex h-[20px] items-center">
                                        <ThemeImg className="flex-none" src="/images/app-common/icon_pin.svg" darkSrc="/images/app-common/icon_pin_dark.svg" width={11} height={11} alt=""/>
                                        <span className={`font-normal whitespace-pre text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{` ${center.distance}km`}</span>
                                    </p>
                                )}
                                <p className={`wrap-anywhere font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{center.address}</p>
                            </>
                        ) : (
                            <>
                                <Skeleton className="my-[4px] h-[16px] w-[120px] rounded-[4px]"/>
                                <Skeleton className="my-[3px] h-[12px] w-[180px] max-w-full rounded-[4px]"/>
                            </>
                        )}
                    </div>
                </div>
                <div className="grid grid-cols-[130.17fr_193.54fr] gap-[var(--prot-shared-itemspacing-8,8px)]">
                    <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className={`${buttonClassName} border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                        자세히 보기
                    </button>
                    <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className={`${buttonClassName} bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}>
                        이 센터 선택하기
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function CenterMapCard({fallbackHref, selectHref, flowPath}) {
    const {centerId, centerQuery} = useMapCenterQuery();
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [isAgreementOpen, setIsAgreementOpen] = useState(false);
    const exitFlow = useExitFlow(flowPath);
    const selectMutation = useSelectCenterMutation(() => exitFlow(selectHref));

    if (!centerId) redirect(fallbackHref);
    if (centerQuery.isError) return null;
    if (centerQuery.isPending) return <CenterMapCardView fallbackHref={fallbackHref}/>;

    const center = centerQuery.data;
    const isSelectPending = selectMutation.isPending || selectMutation.isSuccess;

    const closeAgreementUnlessSelecting = () => {
        if (!isSelectPending) setIsAgreementOpen(false);
    };

    return (
        <>
            <CenterMapCardView center={center} isSheetOpen={isSheetOpen} onOpenSheet={() => setIsSheetOpen(true)} fallbackHref={fallbackHref}/>
            <CenterDetailSheet
                isOpen={isSheetOpen}
                onClose={() => setIsSheetOpen(false)}
                centerId={center.id}
                onSelect={() => setIsAgreementOpen(true)}
                isSelectPending={isSelectPending}
            />
            <CenterAgreementModal
                isOpen={isAgreementOpen}
                onClose={closeAgreementUnlessSelecting}
                centerName={center.name}
                centerContact={center.contact}
                onAgree={() => selectMutation.mutate({center_id: center.id, agrees: {third_party: true}})}
                isAgreePending={isSelectPending}
            />
        </>
    );
}
