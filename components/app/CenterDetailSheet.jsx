'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import CenterPhotoCard from "@/components/app/CenterPhotoCard";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {disabledPrimaryButtonClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import useCenterQuery from "@/hooks/useCenterQuery";
import {formatNumber, getCenterInfoRows} from "@/lib/util/utils";

const iconPath = '/images/user-center-sheet';

const titleTextClassName = 'font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const descriptionTextClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const infoCardClassName = 'mx-[21.57px] mt-[8.58px] flex flex-col rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const infoRowClassName = 'flex items-start gap-[var(--prot-shared-itemspacing-12,12px)] border-b-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[var(--prot-shared-paddingleft-16,16px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[14px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]';

const infoIconBoxClassName = 'flex size-[32px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-surface-canvas)] p-[8px] dark:bg-[var(--prot-dark-background-secondary)]';

const infoTextBoxClassName = 'flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]';

export const centerInfoIcons = {
    address: {src: `${iconPath}/icon_location.svg`, darkSrc: `${iconPath}/icon_location_dark.svg`},
    hours: {src: `${iconPath}/icon_clock.svg`, darkSrc: `${iconPath}/icon_clock_dark.svg`},
    phone: {src: `${iconPath}/icon_phone.svg`, darkSrc: `${iconPath}/icon_phone_dark.svg`},
};

const facilityCellClassName = 'flex min-w-0 flex-col items-center gap-[var(--prot-shared-itemspacing-4,4px)] rounded-[var(--prot-shared-cornerradius-12,12px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[9.571px] pb-[9.571px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const facilityGridClassName = 'mt-[7.72px] grid grid-cols-4 gap-x-[8px] gap-y-[3.143px]';

const membershipCardClassName = 'flex flex-col gap-[var(--prot-shared-itemspacing-6,6px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[13.571px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const emphasizedNameClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const emphasizedPriceClassName = 'font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';
const nameClassName = 'font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const priceClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const sectionTitleClassName = 'px-[var(--prot-shared-paddingleft-10,10px)] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const facilitySectionClassName = 'mx-[22px] mt-[32px]';

const membershipSectionClassName = 'mx-[22px] mt-[11.851px] flex flex-col gap-[var(--prot-shared-itemspacing-13,13px)]';

function CenterDetailContent({center, titleId, isOpen}) {
    const photos = center.photo_imgs.map(photo => ({key: photo.id, url: photo.url}));

    return (
        <>
            <CenterPhotoCard name={center.name} photos={photos} nameAs="h2" nameId={titleId} isShown={isOpen} className="mx-[22px]"/>

            <ul className={infoCardClassName}>
                {getCenterInfoRows(center).map(row => (
                    <li key={row.key} className={infoRowClassName}>
                        <span className={infoIconBoxClassName}>
                            <ThemeImg className="flex-none" src={centerInfoIcons[row.key].src} darkSrc={centerInfoIcons[row.key].darkSrc} width={16} height={16} alt=""/>
                        </span>
                        <span className={infoTextBoxClassName}>
                            <span className={`wrap-anywhere ${titleTextClassName}`}>{row.title}</span>
                            {row.description && <span className={descriptionTextClassName}>{row.description}</span>}
                        </span>
                    </li>
                ))}
            </ul>

            <section className={facilitySectionClassName}>
                <h3 className={sectionTitleClassName}>편의시설</h3>
                {center.facilities.length > 0 ? (
                    <ul className={facilityGridClassName}>
                        {center.facilities.map(facility => (
                            <li key={facility.id} className={facilityCellClassName}>
                                <span className="flex size-[24px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)] bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-brand-tint)]">
                                    <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">✓</span>
                                </span>
                                <span className="w-full text-center font-bold wrap-anywhere text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{facility.name}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <EmptyNotice className="mt-[7.72px] px-[var(--prot-shared-paddingleft-10,10px)]">등록된 편의시설이 없어요</EmptyNotice>
                )}
            </section>

            <section className={membershipSectionClassName}>
                <h3 className={sectionTitleClassName}>이용권 안내</h3>
                {center.membership_products.length > 0 ? (
                    <ul className={membershipCardClassName}>
                        {center.membership_products.map((membershipProduct, index) => (
                            <li key={membershipProduct.id} className="flex items-start justify-between gap-[12px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">
                                <span className={`min-w-0 flex-1 wrap-anywhere ${index === 0 ? emphasizedNameClassName : nameClassName}`}>{membershipProduct.name}</span>
                                <span className={`flex-none whitespace-nowrap ${index === 0 ? emphasizedPriceClassName : priceClassName}`}>{formatNumber(membershipProduct.price)}원</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <EmptyNotice className="px-[var(--prot-shared-paddingleft-10,10px)]">등록된 이용권이 없어요</EmptyNotice>
                )}
            </section>
        </>
    );
}

function CenterDetailContentSkeleton() {
    return (
        <div aria-busy="true">
            <Skeleton className="mx-[22px] h-[140px] rounded-[var(--prot-shared-cornerradius-14,14px)]"/>

            <ul className={infoCardClassName}>
                {Object.keys(centerInfoIcons).map(key => (
                    <li key={key} className={infoRowClassName}>
                        <span className={infoIconBoxClassName}>
                            <ThemeImg className="flex-none" src={centerInfoIcons[key].src} darkSrc={centerInfoIcons[key].darkSrc} width={16} height={16} alt=""/>
                        </span>
                        <span className={infoTextBoxClassName}>
                            <Skeleton className="my-[3px] h-[14px] w-[160px] max-w-full rounded-[4px]"/>
                            {key !== 'address' && <Skeleton className="my-[3px] h-[12px] w-[120px] max-w-full rounded-[4px]"/>}
                        </span>
                    </li>
                ))}
            </ul>

            <section className={facilitySectionClassName}>
                <h3 className={sectionTitleClassName}>편의시설</h3>
                <ul className={facilityGridClassName}>
                    {Array.from({length: 4}, (_, index) => (
                        <li key={index}>
                            <Skeleton className="h-[67.142px] rounded-[var(--prot-shared-cornerradius-12,12px)]"/>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={membershipSectionClassName}>
                <h3 className={sectionTitleClassName}>이용권 안내</h3>
                <ul className={membershipCardClassName}>
                    {Array.from({length: 3}, (_, index) => (
                        <li key={index} className="flex items-start justify-between gap-[12px]">
                            <Skeleton className="my-[3px] h-[14px] w-[90px] rounded-[4px]"/>
                            <Skeleton className="my-[3px] h-[14px] w-[70px] rounded-[4px]"/>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}

export default function CenterDetailSheet({isOpen, onClose, centerId, onSelect, isSelectPending = false}) {
    const titleId = useId();
    const hasSelectButton = Boolean(onSelect);

    const {data: center, isLoading} = useCenterQuery(centerId, {enabled: isOpen});
    const selectButtonClassName = `h-[48px] min-w-0 flex-1 ${labelClassName} ${isSelectPending ? disabledPrimaryButtonClassName : primaryButtonClassName}`;

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.4)]"
            labelledBy={titleId}
            panelClassName={`flex ${hasSelectButton ? 'h-[calc(694.071px+env(safe-area-inset-bottom))]' : 'h-[calc(607.5px+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)]'} flex-col rounded-t-[24px] bg-[var(--prot-color-surface-default)] pt-[var(--prot-shared-paddingtop-10,10px)] drop-shadow-[0px_-10px_15px_rgba(23,23,23,0.2)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none`}
        >
            <div className="flex flex-none justify-center pb-[var(--prot-shared-paddingbottom-14,14px)]">
                <span className="h-[4.08px] w-[42px] rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-surface-selected)]"/>
            </div>

            <div className="min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain">
                {center && !isLoading ? <CenterDetailContent center={center} titleId={titleId} isOpen={isOpen}/> : <CenterDetailContentSkeleton/>}
            </div>

            {hasSelectButton && (
                <div className="flex flex-none border-t-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[var(--prot-shared-paddingleft-22,22px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[calc(var(--prot-shared-paddingbottom-24,24px)+env(safe-area-inset-bottom))] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                    <button type="button" onClick={onSelect} disabled={isSelectPending} className={selectButtonClassName}>
                        이 센터 선택하기
                    </button>
                </div>
            )}

            <button type="button" aria-label="닫기" onClick={onClose} className="absolute top-[0.04px] left-1/2 h-[24px] w-[64px] -translate-x-1/2 cursor-pointer"/>
        </BottomSheet>
    );
}
