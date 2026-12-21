'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {centerInfoIcons} from "@/components/app/CenterDetailSheet";
import CenterPhotoCard from "@/components/app/CenterPhotoCard";
import SidePanel from "@/components/owner/SidePanel";
import {OwnerPanelCloseButton} from "@/components/owner/OwnerPanelHeader";
import useOwnerMembershipProductsQuery from "@/hooks/useOwnerMembershipProductsQuery";
import useOwnerCenterHoursQuery from "@/hooks/useOwnerCenterHoursQuery";
import {CenterHourType} from "@/enums/types";
import {formatNumber, getCenterInfoRows} from "@/lib/util/utils";
import {dialogTitleClassName, glassCardClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";

const sectionTitleClassName = `px-[10px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const infoDescriptionClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const firstMembershipNameClassName = 'font-medium';
const firstMembershipPriceClassName = 'font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';
const membershipNameClassName = 'font-normal';
const membershipPriceClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const skeletonMembershipCount = 2;

export default function SettingsPreviewPanel({isOpen, onClose, preview}) {
    const titleId = useId();
    const consultationHoursQuery = useOwnerCenterHoursQuery(CenterHourType.CONSULTATION, {enabled: isOpen});
    const membershipsQuery = useOwnerMembershipProductsQuery({enabled: isOpen});
    const visibleMemberships = membershipsQuery.isSuccess ? membershipsQuery.data.filter(membership => membership.is_visible === 1) : [];

    const infoRows = getCenterInfoRows({...preview, consultation_hours: consultationHoursQuery.isSuccess ? consultationHoursQuery.data : null});

    return (
        <SidePanel
            isOpen={isOpen}
            dimClassName="bg-[rgba(0,0,0,0.65)]"
            labelledBy={titleId}
            panelClassName="w-[390px] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]"
            resetScrollOnOpen
        >
            <div className="flex flex-col gap-[20px] p-[20px]">
                <div className="flex items-center justify-between gap-[12px] border-b-[0.684px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pb-[11.316px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                    <h2 id={titleId} className={`whitespace-nowrap ${dialogTitleClassName}`}>미리 보기</h2>
                    <OwnerPanelCloseButton onClick={onClose}/>
                </div>

                <div>
                    <CenterPhotoCard name={preview.name} photos={preview.photos} isShown={isOpen} className="mt-[0.707px]"/>

                    <ul className={`-mx-[0.43px] mt-[8.58px] flex flex-col ${glassCardClassName}`}>
                        {infoRows.map(row => (
                            <li key={row.key} className="flex items-start gap-[var(--prot-shared-itemspacing-12,12px)] border-b-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[var(--prot-shared-paddingleft-16,16px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[14px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                                <span className="flex size-[32px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-surface-canvas)] p-[8px] dark:bg-[var(--prot-dark-background-secondary)]">
                                    <ThemeImg className="flex-none" src={centerInfoIcons[row.key].src} darkSrc={centerInfoIcons[row.key].darkSrc} width={16} height={16} alt=""/>
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]">
                                    <span className={`wrap-anywhere font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>{row.title}</span>
                                    {row.key === 'phone' && consultationHoursQuery.isLoading
                                        ? <Skeleton className="my-[3px] h-[12px] w-[140px] max-w-full rounded-[4px]"/>
                                        : row.description && <span className={infoDescriptionClassName}>{row.description}</span>}
                                </span>
                            </li>
                        ))}
                    </ul>

                    <section className="mt-[13.857px]">
                        <h3 className={sectionTitleClassName}>편의시설</h3>
                        {preview.facilities.length > 0 ? (
                            <ul className="mt-[7.721px] grid grid-cols-4 gap-x-[8px] gap-y-[3.143px]">
                                {preview.facilities.map(facility => (
                                    <li key={facility} className="flex min-w-0 flex-col items-center gap-[4px] rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[9.571px] pb-[9.571px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                                        <span className="flex size-[24px] flex-none items-center justify-center rounded-[8px] bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-brand-tint)]">
                                            <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">✓</span>
                                        </span>
                                        <span className={`w-full text-center font-bold wrap-anywhere text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${primaryTextClassName}`}>{facility}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <EmptyNotice className="mt-[7.721px] px-[10px]">등록된 편의시설이 없어요</EmptyNotice>
                        )}
                    </section>

                    <section className="mt-[11.851px] mr-[4px] flex flex-col gap-[13px]">
                        <h3 className={sectionTitleClassName}>이용권 안내</h3>
                        {membershipsQuery.isLoading && (
                            <ul aria-busy="true" className={`flex flex-col gap-[var(--prot-shared-itemspacing-6,6px)] p-[13.571px] ${glassCardClassName}`}>
                                {Array.from({length: skeletonMembershipCount}, (_, index) => (
                                    <li key={index} className="flex items-start justify-between gap-[12px]">
                                        <Skeleton className="my-[3px] h-[14px] w-[90px] rounded-[4px]"/>
                                        <Skeleton className="my-[3px] h-[14px] w-[70px] rounded-[4px]"/>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {membershipsQuery.isSuccess && (visibleMemberships.length > 0 ? (
                            <ul className={`flex flex-col gap-[var(--prot-shared-itemspacing-6,6px)] p-[13.571px] ${glassCardClassName}`}>
                                {visibleMemberships.map((membership, index) => (
                                    <li key={membership.id} className="flex items-start justify-between gap-[12px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">
                                        <span className={`min-w-0 flex-1 wrap-anywhere ${index === 0 ? firstMembershipNameClassName : membershipNameClassName} ${primaryTextClassName}`}>{membership.name}</span>
                                        <span className={`flex-none whitespace-nowrap ${index === 0 ? firstMembershipPriceClassName : membershipPriceClassName}`}>{formatNumber(membership.price)}원</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <EmptyNotice className="px-[10px]">등록된 이용권이 없어요</EmptyNotice>
                        ))}
                    </section>
                </div>
            </div>
        </SidePanel>
    );
}
