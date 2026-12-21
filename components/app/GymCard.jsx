import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import KakaoMap from "@/components/app/KakaoMap";
import Skeleton from "@/components/app/Skeleton";
import useGrantedDeviceLocation from "@/hooks/useGrantedDeviceLocation";
import {getKakaoMapDirectionsUrl, openKakaoMapLink} from "@/lib/util/kakaoMap";
import {formatClosedDays, formatTodayHour} from "@/lib/util/utils";

const imagePath = '/images/user-gym-card';

export const toGymCardItem = (center) => ({
    id: center.id,
    name: center.name,
    distance: center.distance === null ? null : `${center.distance}km`,
    detail: {
        address: center.address,
        hours: `${formatTodayHour(center.today_hour, '영업 ')} / ${formatClosedDays(center.hours)}`,
        location: center.latitude === null || center.longitude === null ? null : {latitude: center.latitude, longitude: center.longitude},
    },
});

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const darkCardShadowClassName = 'dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05),0px_4px_12px_0px_rgba(20,20,20,0.2)]';

const selectedCardClassName = `border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default-alpha-10)] p-[0.143px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] ${darkCardShadowClassName}`;

const otherCardClassName = `border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${darkCardShadowClassName}`;

const variants = {
    change: {selectedShadowClassName: '', selectedChevronBoxClassName: '', hasDirectionsButton: false},
    select: {
        selectedShadowClassName: 'shadow-[0px_6px_16px_0px_rgba(106,106,106,0.1)]',
        selectedChevronBoxClassName: 'bg-[var(--prot-color-brand-primary-alpha-4)] p-[6px] dark:bg-[var(--prot-dark-brand-tint)]',
        hasDirectionsButton: true,
    },
};

const mapBoxClassName = 'h-[160px] bg-[var(--prot-color-supporting-e6e8ec)] dark:bg-[var(--prot-dark-surface-elevated)]';

const mapLevel = 3;

const cardHeaderClassName = 'flex w-full items-center gap-[var(--prot-shared-itemspacing-12,12px)] p-[var(--prot-shared-paddingleft-14,14px)] text-left';

const detailTextRowClassName = 'flex items-center justify-between gap-[var(--prot-shared-itemspacing-10,10px)] pt-[var(--prot-shared-paddingtop-10,10px)] pr-[var(--prot-shared-paddingright-13-989999771118164,13.99px)] pb-[var(--prot-shared-paddingbottom-14,14px)] pl-[var(--prot-shared-paddingleft-14,14px)]';

const directionsButtonClassName = `flex h-[37.143px] w-[62.143px] flex-none items-center justify-center rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-center font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

function DirectionsButton({name, detail}) {
    const origin = useGrantedDeviceLocation(detail.location !== null);
    const href = getKakaoMapDirectionsUrl({name, location: detail.location, address: detail.address, origin});

    return (
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={openKakaoMapLink} className={`relative cursor-pointer touch-target ${directionsButtonClassName}`}>길찾기</a>
    );
}

function SelectedChevron({variantStyle}) {
    return (
        <span className={`flex size-[30px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-30,30px)] ${variantStyle.selectedChevronBoxClassName}`}>
            <Img className="flex-none -rotate-90" src={`${imagePath}/icon_chevron_up.svg`} width={18} height={18} alt=""/>
        </span>
    );
}

const gymMarker = (
    <div className="relative flex flex-col items-start">
        <div className="flex size-[53.74px] flex-none items-center justify-center">
            <div className="flex size-[38px] flex-none -rotate-45 items-center justify-center rounded-tl-[19px] rounded-tr-[19px] rounded-br-[19px] border-2 border-[var(--prot-color-surface-default)] bg-[var(--prot-color-brand-primary)] p-[var(--prot-shared-paddingleft-0-8571408987045288,0.857px)] drop-shadow-[0px_6px_7px_rgba(245,67,54,0.33)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src={`${imagePath}/icon_marker.svg`} darkSrc={`${imagePath}/icon_marker_dark.svg`} width={15.0048} height={15.0048} alt=""/>
            </div>
        </div>
        <span className="absolute bottom-[-0.13px] left-[calc(50%+3.93px)] h-[6px] w-[24px] -translate-x-1/2 rounded-[var(--prot-shared-cornerradius-7-5,7.5px)] bg-[var(--prot-color-text-primary-alpha-18)] blur-[1px] dark:bg-[var(--prot-dark-text-primary)]"/>
    </div>
);

function GymDetail({name, detail, hasDirectionsButton}) {
    const location = detail.location;

    return (
        <div className="bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            {location === null ? (
                <EmptyNotice className={`flex items-center justify-center text-center ${mapBoxClassName}`}>지도에 표시할 위치가 없어요</EmptyNotice>
            ) : (
                <KakaoMap
                    latitude={location.latitude}
                    longitude={location.longitude}
                    level={mapLevel}
                    isInteractive={false}
                    markers={[{key: 'gym', latitude: location.latitude, longitude: location.longitude, zIndex: 1, content: gymMarker}]}
                    className={mapBoxClassName}
                />
            )}
            <div className={detailTextRowClassName}>
                <div className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]">
                    <p className={`font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{detail.address}</p>
                    <p className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{detail.hours}</p>
                </div>
                {hasDirectionsButton && <DirectionsButton name={name} detail={detail}/>}
            </div>
        </div>
    );
}

const collapsedChevron = (
    <span className="flex size-[30px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-30,30px)]">
        <ThemeImg className="flex-none rotate-90" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
    </span>
);

export function GymCardSkeleton({isSelected = false, variant}) {
    const variantStyle = variants[variant];

    return (
        <li className={`overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border ${isSelected ? `${selectedCardClassName} ${variantStyle.selectedShadowClassName}` : otherCardClassName}`}>
            <div className={cardHeaderClassName}>
                <div className="flex min-w-0 flex-1">
                    <Skeleton className="my-[4px] h-[16px] w-[120px] rounded-[4px]"/>
                </div>
                {isSelected ? <SelectedChevron variantStyle={variantStyle}/> : collapsedChevron}
            </div>
            {isSelected && (
                <div className="bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                    <Skeleton className="h-[160px] w-full"/>
                    <div className={detailTextRowClassName}>
                        <div className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]">
                            <Skeleton className="my-[3px] h-[14px] w-[180px] max-w-full rounded-[4px]"/>
                            <Skeleton className="my-[3px] h-[12px] w-[140px] max-w-full rounded-[4px]"/>
                        </div>
                        {variantStyle.hasDirectionsButton && <span aria-hidden="true" className={directionsButtonClassName}>길찾기</span>}
                    </div>
                </div>
            )}
        </li>
    );
}

export default function GymCard({gym, isSelected, onSelect, variant}) {
    const variantStyle = variants[variant];
    const hasDistance = gym.distance !== null;

    return (
        <li className={`overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border ${isSelected ? `${selectedCardClassName} ${variantStyle.selectedShadowClassName}` : otherCardClassName}`}>
            <button type="button" aria-pressed={isSelected} onClick={onSelect} className={`cursor-pointer ${cardHeaderClassName}`}>
                {gym.code && (
                    <span className="flex size-[44px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-12,12px)] bg-[var(--prot-color-surface-canvas)] p-[12px] dark:bg-[var(--prot-dark-background-secondary)]">
                        <ThemeImg className="flex-none" src={`${imagePath}/icon_code.svg`} darkSrc={`${imagePath}/icon_code_dark.svg`} width={20} height={20} alt=""/>
                    </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-3-009999990463257,3.01px)]">
                    <span className={`font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{gym.name}</span>
                    {(hasDistance || gym.code) && (
                        <span className="flex items-start gap-[var(--prot-shared-itemspacing-8,8px)]">
                            {hasDistance && (
                                <span className="flex h-[20px] flex-none items-center gap-[var(--prot-shared-itemspacing-3-0199999809265137,3.02px)]">
                                    <ThemeImg className="flex-none" src="/images/app-common/icon_pin.svg" darkSrc="/images/app-common/icon_pin_dark.svg" width={11} height={11} alt=""/>
                                    <span className={`font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{gym.distance}</span>
                                </span>
                            )}
                            {gym.code && <span className={`font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>코드 {gym.code}</span>}
                        </span>
                    )}
                </span>
                {isSelected ? <SelectedChevron variantStyle={variantStyle}/> : collapsedChevron}
            </button>
            {isSelected && gym.detail && <GymDetail name={gym.name} detail={gym.detail} hasDirectionsButton={variantStyle.hasDirectionsButton}/>}
        </li>
    );
}
