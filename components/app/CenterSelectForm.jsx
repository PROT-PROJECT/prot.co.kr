'use client';

import {Suspense, useState} from "react";
import Link from "next/link";
import {useInfiniteQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import GymCard, {GymCardSkeleton, toGymCardItem} from "@/components/app/GymCard";
import LocationAgreementModal from "@/components/app/LocationAgreementModal";
import {boldPrimaryButtonClassName, bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, labelLargeClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import useDeviceLocationRequest from "@/hooks/useDeviceLocationRequest";
import useQueryForm from "@/hooks/useQueryForm";
import centersApi from "@/lib/api/centersApi";
import {TRAINER_GYM_CODE_PATH} from "@/lib/util/constants";
import {getDirectionParticle, getNextPageParam, getTotal} from "@/lib/util/utils";

const getUserSubmitLabel = gym => `${gym.name}${getDirectionParticle(gym.name)} 계속`;

const trainerSubmitLabel = '초대 코드 입력';

const variants = {
    user: {submitHref: '/sign-up/center/map', getSubmitLabel: getUserSubmitLabel, emptyLabel: '계속', buttonClassName: primaryButtonClassName, textSizeClassName: labelClassName},
    userChange: {submitHref: '/mypage/center/map', getSubmitLabel: getUserSubmitLabel, emptyLabel: '계속', buttonClassName: primaryButtonClassName, textSizeClassName: labelClassName},
    trainer: {submitHref: TRAINER_GYM_CODE_PATH, getSubmitLabel: () => trainerSubmitLabel, emptyLabel: trainerSubmitLabel, buttonClassName: boldPrimaryButtonClassName, textSizeClassName: labelLargeClassName},
};

const skeletonCardCount = 4;

const imagePath = '/images/user-sign-up-flow';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

const listClassName = 'mt-[10px] flex flex-col gap-[var(--prot-shared-itemspacing-9-100000381469727,9.1px)]';

const submitBarClassName = `px-[var(--prot-shared-paddingleft-20,20px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[calc(var(--prot-shared-paddingbottom-24,24px)+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`;

function SearchBox({value, onChange, onSubmit}) {
    return (
        <form role="search" onSubmit={onSubmit}>
            <label className="mt-[34px] flex h-[48px] items-center gap-[var(--prot-shared-itemspacing-10,10px)] rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[17.571px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src="/images/app-common/icon_search.svg" darkSrc="/images/app-common/icon_search_dark.svg" width={18} height={18} alt=""/>
                <input type="text" enterKeyHint="search" placeholder="헬스장 이름" aria-label="헬스장 이름" value={value} onChange={onChange} readOnly={!onChange} className={`h-[24px] w-full min-w-0 bg-transparent font-medium text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)] ${primaryTextClassName} outline-none placeholder:text-[color:var(--prot-light-text-tertiary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}/>
            </label>
        </form>
    );
}

function NearbyButton({onClick, isLocating = false}) {
    return (
        <div className="mt-[12px] flex justify-end pt-[var(--prot-shared-paddingtop-4,4px)]">
            <button type="button" onClick={onClick} disabled={!onClick || isLocating} className="relative flex h-[34px] w-[107.714px] cursor-pointer touch-target items-center justify-center gap-[4px] px-[13.5px] rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <ThemeImg className="flex-none" src={`${imagePath}/icon_gps.svg`} darkSrc={`${imagePath}/icon_gps_dark.svg`} width={13.7143} height={13.7143} alt=""/>
                <span className={`text-center font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName}`}>내 주변보기</span>
            </button>
        </div>
    );
}

function CenterListSkeleton() {
    return (
        <>
            <ul aria-busy="true" className={listClassName}>
                {Array.from({length: skeletonCardCount}, (_, index) => (
                    <GymCardSkeleton key={index} isSelected={index === 0} variant="select"/>
                ))}
            </ul>
            <div className={submitBarClassName}>
                <span aria-busy="true" className={`h-[52px] w-full ${disabledPrimaryButtonClassName}`}>
                    <Skeleton className="my-[4px] h-[16px] w-[160px] rounded-[4px]"/>
                </span>
            </div>
        </>
    );
}

function CenterSelectFormSkeleton() {
    return (
        <>
            <SearchBox value=""/>
            <NearbyButton/>
            <CenterListSkeleton/>
        </>
    );
}

function CenterSelectFormContent({variant}) {
    const variantOption = variants[variant];
    const {form, searchTerm, search, onWordChange} = useQueryForm({word: ''}, {closeKeyboardOnSearch: true});
    const [selectedCenter, setSelectedCenter] = useState(null);
    const [nearbyLocation, setNearbyLocation] = useState(null);
    const {isLocating, requestLocation, agreementModalProps} = useDeviceLocationRequest();

    const {data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['centers', form, nearbyLocation],
        queryFn: ({pageParam}) => centersApi.index({...form, ...(nearbyLocation === null ? {} : {...nearbyLocation, is_device_location: 1}), page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
    });

    const searchCenters = (event) => {
        setSelectedCenter(null);
        search(event);
    };

    const showNearbyCenters = async () => {
        const location = await requestLocation();
        if (location === null) return;

        setSelectedCenter(null);
        setNearbyLocation(location);
    };

    if (isLoading) {
        return (
            <>
                <SearchBox value={searchTerm} onChange={onWordChange} onSubmit={searchCenters}/>
                <NearbyButton onClick={showNearbyCenters} isLocating={isLocating}/>
                <LocationAgreementModal {...agreementModalProps}/>
                <CenterListSkeleton/>
            </>
        );
    }

    const isEmpty = getTotal(data) === 0;
    const currentCenter = isEmpty ? null : selectedCenter ?? data.pages[0].data[0];

    return (
        <>
            <SearchBox value={searchTerm} onChange={onWordChange} onSubmit={searchCenters}/>
            <NearbyButton onClick={showNearbyCenters} isLocating={isLocating}/>
            <LocationAgreementModal {...agreementModalProps}/>

            {isEmpty ? (
                <EmptyNotice className="mt-[10px] py-[20px] text-center">검색된 헬스장이 없어요</EmptyNotice>
            ) : (
                <>
                    <ul className={listClassName}>
                        <InfiniteList
                            data={data}
                            renderer={center => (
                                <GymCard key={center.id} gym={toGymCardItem(center)} isSelected={center.id === currentCenter.id} onSelect={() => setSelectedCenter(center)} variant="select"/>
                            )}
                        />
                    </ul>
                    <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
                </>
            )}

            <div className={submitBarClassName}>
                {currentCenter ? (
                    <Link href={`${variantOption.submitHref}?center_id=${currentCenter.id}`} className={`h-[52px] w-full ${variantOption.buttonClassName} ${variantOption.textSizeClassName}`}>
                        <span className="min-w-0 truncate">
                            {variantOption.getSubmitLabel(currentCenter)}
                        </span>
                    </Link>
                ) : (
                    <button type="button" disabled className={`h-[52px] w-full ${disabledPrimaryButtonClassName} ${variantOption.textSizeClassName}`}>{variantOption.emptyLabel}</button>
                )}
            </div>
        </>
    );
}

export default function CenterSelectForm({variant = 'user'}) {
    return (
        <Suspense fallback={<CenterSelectFormSkeleton/>}>
            <CenterSelectFormContent variant={variant}/>
        </Suspense>
    );
}
