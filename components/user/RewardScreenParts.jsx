import Img from "@/components/Img";
import {GrowthScreenHeader} from "@/components/user/GrowthScreenParts";
import {formatMinPaymentCondition, formatMonthDayOrFullDate, formatNumber, formatPoint} from "@/lib/util/utils";
import {FormatUserCouponStatus, UserCouponStatus} from "@/enums/types";

export const rewardPrimaryTextClassName = 'text-[#201d1c] dark:text-[color:var(--prot-dark-text-primary)]';

export const rewardSecondaryTextClassName = 'text-[#645e5b] dark:text-[color:var(--prot-dark-text-secondary)]';

export const rewardAccentTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';

export const rewardCardClassName = 'border border-[#ebe5e0] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export const rewardDividerClassName = 'h-px bg-[#ebe5e0] dark:bg-[var(--prot-dark-border-default)]';

export const rewardAmountClassName = 'flex-none font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]';

export const rewardMainClassName = 'pb-[calc(96px+env(safe-area-inset-bottom))]';

export const POINT_COIN_IMAGE_SRC = '/images/user-reward/point_coin_3d.png';

export const COUPON_TICKET_IMAGE_SRC = '/images/user-reward/coupon_ticket_3d.png';

export function RewardScreenHeader({title, fallbackHref}) {
    return (
        <GrowthScreenHeader
            title={title}
            titleClassName={`font-bold text-[19px] leading-[23px] ${rewardPrimaryTextClassName}`}
            fallbackHref={fallbackHref}
            paddingTopClassName="pt-[10.75px]"
        />
    );
}

export function RewardTabButton({label, isSelected, onSelect, className = ''}) {
    return (
        <button type="button" role="tab" aria-selected={isSelected} onClick={onSelect} className={`flex flex-none cursor-pointer ${className}`}>
            <span className="flex flex-col whitespace-nowrap">
                <span className={`leading-[20px] ${isSelected ? `font-bold text-[17px] ${rewardPrimaryTextClassName}` : `font-normal text-[16px] ${rewardSecondaryTextClassName}`}`}>{label}</span>
                <span className={`mt-[9px] h-[3px] rounded-[2px] ${isSelected ? 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]' : ''}`}/>
            </span>
        </button>
    );
}

export function PointWalletCard({balance, className, amountClassName, coinClassName}) {
    return (
        <section className={`relative isolate flex flex-col justify-center overflow-hidden rounded-[24px] bg-[#fff0dc] pl-[26px] dark:bg-[var(--prot-dark-brand-tint)] ${className}`}>
            <h2 className={`font-normal whitespace-nowrap text-[15px] leading-[18px] ${rewardSecondaryTextClassName}`}>사용 가능한 포인트</h2>
            <p className={`font-bold whitespace-nowrap text-[35px] leading-[42px] ${rewardPrimaryTextClassName} ${amountClassName}`}>{formatPoint(balance)}</p>
            <Img src={POINT_COIN_IMAGE_SRC} width={139} height={104} className={`absolute top-1/2 -z-10 max-w-none -translate-y-1/2 object-contain ${coinClassName}`} alt=""/>
        </section>
    );
}

const getCouponStatusLine = (userCoupon) => {
    const statusLabel = FormatUserCouponStatus[userCoupon.status];

    if (userCoupon.status === UserCouponStatus.USED) return `${statusLabel} / ${formatMonthDayOrFullDate(userCoupon.used_at)} 사용`;
    if (userCoupon.status === UserCouponStatus.REVOKED) return `${statusLabel} / ${formatMonthDayOrFullDate(userCoupon.revoked_at)} 회수`;

    return `${statusLabel} / ${formatMonthDayOrFullDate(userCoupon.valid_until)}까지`;
};

export function IssuedCouponCard({userCoupon, as: Tag = 'div', className = '', ...elementProps}) {
    const isAvailable = userCoupon.status === UserCouponStatus.AVAILABLE;

    return (
        <Tag className={`flex flex-col items-center overflow-hidden rounded-[24px] bg-[rgba(245,67,54,0.05)] px-[12px] pb-[31px] dark:bg-[var(--prot-dark-brand-tint)] ${className}`} {...elementProps}>
            <Img src={COUPON_TICKET_IMAGE_SRC} width={157} height={118} className="relative -left-[0.5px] h-[117.75px] w-[157px] max-w-none flex-none object-contain" alt=""/>
            <p className={`-mt-[1.75px] w-full truncate text-center font-bold text-[16px] leading-[19px] ${rewardPrimaryTextClassName}`}>{`${userCoupon.target_label} 할인권`}</p>
            <p className={`mt-[8px] whitespace-nowrap font-bold text-[43px] leading-[51px] ${rewardPrimaryTextClassName}`}>{`${formatNumber(userCoupon.discount_amount)}원`}</p>
            {userCoupon.min_payment_amount > 0 && (
                <p className={`mt-[4px] w-full truncate text-center font-medium text-[13px] leading-[16px] ${rewardSecondaryTextClassName}`}>
                    {`${formatMinPaymentCondition(userCoupon.min_payment_amount)} 적용`}
                </p>
            )}
            <span aria-hidden="true" className="mt-[20px] h-px w-[calc(100%+5px)] flex-none self-start bg-[repeating-linear-gradient(90deg,#cc9b88_0_7px,transparent_7px_14px)]"/>
            <p className={`mt-[28px] w-full truncate text-center font-bold text-[15px] leading-[18px] ${isAvailable ? rewardAccentTextClassName : rewardSecondaryTextClassName}`}>
                {getCouponStatusLine(userCoupon)}
            </p>
        </Tag>
    );
}
