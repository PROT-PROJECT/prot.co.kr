'use client';

import {useState} from "react";
import Link from "next/link";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import useBookingOptionsQuery from "@/hooks/useBookingOptionsQuery";
import {formatPtProductPrice} from "@/lib/util/utils";

const groupLayouts = [
    {key: 'trial', title: '트레이너 등록 상품', listClassName: 'mt-[5px]'},
    {key: 'product', title: 'PT 결제', listClassName: 'mt-[4px]'},
];

const firstGroupTitleClassName = 'mt-[13px]';

const nextGroupTitleClassName = 'mt-[26px]';

const brandPriceClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

const freePriceClassName = 'text-[color:var(--prot-color-status-success)] dark:text-[color:var(--prot-dark-feedback-success)]';

const toProductOption = (product) => ({
    key: `product-${product.id}`,
    query: `pt_product_id=${product.id}`,
    name: product.name,
    description: product.subtitle === null ? `${product.lesson_minutes}분` : `${product.subtitle}, ${product.lesson_minutes}분`,
    price: formatPtProductPrice(product.price),
    priceClassName: product.price === 0 ? freePriceClassName : brandPriceClassName,
});

const getGroupOptions = (bookingOptions, groupKey) => (groupKey === 'trial' ? bookingOptions.trial_products : bookingOptions.products).map(toProductOption);

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const groupTitleClassName = `pl-[4px] font-bold whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)] ${bodySmallClassName}`;

const cardClassName = 'flex min-h-[63px] w-full cursor-pointer items-start gap-[var(--prot-shared-itemspacing-12,12px)] rounded-[var(--prot-shared-cornerradius-16,16px)] border pr-[14.29px] pb-[11px] pl-[13.66px] text-left drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:drop-shadow-none';

const selectedCardClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)]';

const otherCardClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const radioClassName = 'mt-[19.5px] flex size-[22px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-22,22px)] border';

const selectedRadioClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const otherRadioClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-text-secondary)]';

const textColumnClassName = `flex min-w-0 flex-1 flex-col pt-[11.66px] ${bodySmallClassName}`;

const descriptionClassName = '-mt-[1.66px]';

const priceClassName = `mt-[19.83px] flex-none font-extrabold whitespace-nowrap ${bodySmallClassName}`;

const nextButtonClassName = `h-[48px] w-full ${labelClassName}`;

export default function BookingOptionForm({trainerId}) {
    const [selectedOptionKey, setSelectedOptionKey] = useState('');
    const {data: bookingOptions, isLoading, isError} = useBookingOptionsQuery(trainerId);

    if (isError) return null;

    const groups = isLoading ? [] : groupLayouts
        .map(layout => ({...layout, options: getGroupOptions(bookingOptions, layout.key)}))
        .filter(group => group.options.length > 0);
    const selectedOption = groups.flatMap(group => group.options).find(option => option.key === selectedOptionKey);

    return (
        <>
            {isLoading ? (
                <BookingOptionGroupsSkeleton/>
            ) : groups.length === 0 ? (
                <EmptyNotice className={`${firstGroupTitleClassName} pl-[4px]`}>예약할 수 있는 PT 상품이 없어요</EmptyNotice>
            ) : (
                <div role="radiogroup" aria-label="PT 상품">
                    {groups.map((group, index) => (
                        <section key={group.key}>
                            <h3 className={`${groupTitleClassName} ${index === 0 ? firstGroupTitleClassName : nextGroupTitleClassName}`}>{group.title}</h3>
                            <div className={group.listClassName}>
                                {group.options.map(option => {
                                    const isSelected = option.key === selectedOptionKey;
                                    return (
                                        <button key={option.key} type="button" role="radio" aria-checked={isSelected} onClick={() => setSelectedOptionKey(option.key)} className={`${cardClassName} ${isSelected ? selectedCardClassName : otherCardClassName}`}>
                                            <span className={`${radioClassName} ${isSelected ? selectedRadioClassName : otherRadioClassName}`}>
                                                {isSelected && <span className="size-[8px] rounded-[var(--prot-shared-cornerradius-8,8px)] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-text-secondary)]"/>}
                                            </span>
                                            <span className={textColumnClassName}>
                                                <span className="font-bold wrap-anywhere text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{option.name}</span>
                                                <span className={`${descriptionClassName} font-normal wrap-anywhere text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{option.description}</span>
                                            </span>
                                            <span className={`${priceClassName} ${option.priceClassName}`}>{option.price}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            )}

            <div className={`${fixedBottomClassName} ${bottomFadeClassName} pt-[44.67px] pr-[19.81px] pb-[calc(22px+env(safe-area-inset-bottom))] pl-[20.19px]`}>
                {selectedOption ? (
                    <Link href={`/trainers/${trainerId}/booking/schedule?${selectedOption.query}`} className={`${nextButtonClassName} ${primaryButtonClassName}`}>다음으로</Link>
                ) : (
                    <button type="button" disabled className={`${nextButtonClassName} ${disabledPrimaryButtonClassName}`}>다음으로</button>
                )}
            </div>
        </>
    );
}

function BookingOptionGroupsSkeleton() {
    return (
        <div aria-busy="true">
            {groupLayouts.map((layout, index) => (
                <section key={layout.key}>
                    <h3 className={`${groupTitleClassName} ${index === 0 ? firstGroupTitleClassName : nextGroupTitleClassName}`}>{layout.title}</h3>
                    <div className={layout.listClassName}>
                        <div className={`${cardClassName} ${otherCardClassName} cursor-default`}>
                            <div className={`${radioClassName} ${otherRadioClassName}`}/>
                            <div className={textColumnClassName}>
                                <div className="py-[3px]">
                                    <Skeleton className="h-[14px] w-[100px] rounded-[4px]"/>
                                </div>
                                <div className={`${descriptionClassName} py-[3px]`}>
                                    <Skeleton className="h-[14px] w-[150px] max-w-full rounded-[4px]"/>
                                </div>
                            </div>
                            <div className={`${priceClassName} py-[3px]`}>
                                <Skeleton className="h-[14px] w-[56px] rounded-[4px]"/>
                            </div>
                        </div>
                    </div>
                </section>
            ))}
        </div>
    );
}
