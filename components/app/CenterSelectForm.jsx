'use client';

import {Suspense, useEffect, useState} from "react";
import {showConfirm} from "@/lib/util/dialog";
import useGoBack from "@/hooks/useGoBack";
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
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import useQueryForm from "@/hooks/useQueryForm";
import centersApi from "@/lib/api/centersApi";
import {TRAINER_GYM_CODE_PATH} from "@/lib/util/constants";
import {getDirectionParticle, getNextPageParam, getTotal} from "@/lib/util/utils";

// 가입 흐름 센터 선택의 검색, 내 주변보기, 센터 목록, 계속 버튼. Figma 센터 선택(1:4053), 다크(31:21746) 기준
// 트레이너앱 헬스장 추가 · 검색(1:9033, 다크 31:31608)도 같은 Figma 묶음이라 같이 쓴다 (variant="trainer"). 아래 버튼 문구와 이동 주소만 다르다
// 목록은 누구나 부르는 센터 목록(GET /api/centers, 무한 스크롤)이다. 검색칸은 헬스장 이름으로 찾고(word) 검색어는 주소에 둔다 (useQueryForm. 길찾기에서 돌아와도 남는다)
// 카드(GymCard, Gym details 4)는 Figma 에 펼친 선택 모습과 접힌 기본 모습이 모두 있어서 눌러 고를 수 있게 한다
// 내 주변보기는 기기 위치(getDeviceLocation, 앱은 Capacitor Geolocation, 웹은 브라우저 위치)를 받아 목록 API 에 latitude, longitude 로 넣는다. 가까운 순으로 오고 카드에 거리가 나온다 (사용자 지시 11-25)
//   처음 누르면 위치기반서비스 이용약관 동의(LocationAgreementModal)부터 받는다. 사람의 위치를 보내는 요청이라 is_device_location 을 같이 보내 서버가 위치정보 이용 사실을 남기게 한다
// 계속 버튼 문구가 고른 센터 이름이라 고르지 않은 상태의 문구가 Figma 에 없어서, 목록 첫 센터가 골라진 상태로 시작하고 검색하면 다시 첫 센터다 (사용자 확인 11-25)
// 검색 결과가 없으면 고를 센터가 없어 [계속] 문구로 두고 누를 수 없다 (사용자 확인 11-25)
// 계속 버튼은 Figma 연결대로 길찾기(1:3831, /sign-up/center/map)로 가고 고른 센터를 주소의 center_id 로 넘긴다 (02 프론트 연동 때 바꿀 것)
// 트레이너앱의 초대 코드 입력 버튼은 고른 센터를 center_id 로 붙여 헬스장 추가 · 코드 입력(1:8987, TRAINER_GYM_CODE_PATH)으로 바로 간다. 문구는 Figma 수정본대로 고른 센터와 상관없이 같다
//   Figma 연결은 길찾기(12:20576)지만 목록 카드에 지도, 주소, 영업시간이 이미 보여서 길찾기를 거치지 않는다 (사용자 지시 12-07)
// 회원앱 마이의 헬스장 변경(/mypage/center, 사용자 지시 11-25)도 가입 센터 선택과 같은 화면이라 같이 쓰고, 계속 버튼은 마이 헬스장 변경의 길찾기(/mypage/center/map)로 간다 (variant="userChange")
// 주소의 검색어를 읽어서(useSearchParams) Suspense 로 감싸고, 감싸는 동안은 불러오는 중 모습을 그린다

// 회원앱 계속 버튼 문구 (Figma: 스트롱핏 강남점으로 계속)
const getUserSubmitLabel = gym => `${gym.name}${getDirectionParticle(gym.name)} 계속`;

// 트레이너앱 아래 버튼 문구. 고른 센터와 상관없이 같다 (Figma 수정본 1:9033)
const trainerSubmitLabel = '초대 코드 입력';

// 화면마다 다른 아래 버튼 문구, 굵기, 글자 크기, 이동 주소(submitHref, 고른 센터를 center_id 로 붙인다). emptyLabel 은 고를 센터가 없어 누를 수 없을 때의 문구다
// user: 회원앱 가입 센터 선택, userChange: 회원앱 마이 헬스장 변경 (Figma 센터 선택 1:4053 Label SemiBold 14px)
// trainer: 트레이너앱 헬스장 추가 · 검색 (Figma 수정본 1:9033 LabelLarge Bold 16px)
const variants = {
    user: {submitHref: '/sign-up/center/map', getSubmitLabel: getUserSubmitLabel, emptyLabel: '계속', buttonClassName: primaryButtonClassName, textSizeClassName: labelClassName},
    userChange: {submitHref: '/mypage/center/map', getSubmitLabel: getUserSubmitLabel, emptyLabel: '계속', buttonClassName: primaryButtonClassName, textSizeClassName: labelClassName},
    trainer: {submitHref: TRAINER_GYM_CODE_PATH, getSubmitLabel: () => trainerSubmitLabel, emptyLabel: trainerSubmitLabel, buttonClassName: boldPrimaryButtonClassName, textSizeClassName: labelLargeClassName},
};

// 불러오는 중에 그리는 카드 수 (Figma 목록 4장)
const skeletonCardCount = 4;

const imagePath = '/images/user-sign-up-flow';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

const listClassName = 'mt-[10px] flex flex-col gap-[var(--prot-shared-itemspacing-9-100000381469727,9.1px)]';

const submitBarClassName = `px-[var(--prot-shared-paddingleft-20,20px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[calc(var(--prot-shared-paddingbottom-24,24px)+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`;

// PROT / Controls (Kind=Search). 누르면 뜨는 화면이 Figma 에 없어서 입력칸으로 두고, 키보드의 검색(엔터)으로 센터 목록 API 에서 찾는다 (사용자 지시 11-25). 테두리 1px 를 뺀 안쪽 여백이다
// value, onChange, onSubmit: 검색어와 검색 (불러오는 중 모습에서는 주지 않는다)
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

// PROT / Badge (Kind=Badge 2). 누르면 기기 위치로 가까운 센터부터 보인다 (CenterSelectFormContent). 보이는 높이는 Figma 34px 이고 누르는 영역만 44px 로 넓힌다
// Figma 수정본은 글자가 Label small SemiBold(12px)이고 크기가 107.714x34 다. 고정 문구라 Figma 폭을 그대로 쓴다
// onClick: 눌렀을 때 (불러오는 중 모습에서는 주지 않아 누를 수 없다), isLocating: 기기 위치를 받는 중인지 (그동안 누를 수 없다)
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

// 불러오는 중 모습. 검색칸, 내 주변보기는 그대로 그리고 카드와 계속 버튼 문구만 자리로 그린다 (첫 카드는 펼친 모습)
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

// Figma '내 주변 / 위치 확인 불가' (1837:44883)
const locationFailedConfirm = {title: '현재 위치를 찾을 수 없어요', description: '위치 서비스를 켜거나 센터 이름을 검색해 주세요.', cancelLabel: '직접 검색', confirmLabel: '다시 시도'};

function CenterSelectFormContent({variant}) {
    const variantOption = variants[variant];
    // 검색하면 결과 목록이 키보드에 가리지 않게 키보드를 내린다
    const {form, searchTerm, search, onWordChange} = useQueryForm({word: ''}, {closeKeyboardOnSearch: true});
    // 고른 센터. 고르기 전과 검색한 뒤에는 목록 첫 센터다
    const [selectedCenter, setSelectedCenter] = useState(null);
    // 내 주변보기로 받은 기기 위치 {latitude, longitude}. 받으면 목록에 위치를 넣어 가까운 순으로 받고 카드에 거리가 나온다 (검색어와 같이 쓴다)
    //   검색어와 달리 주소에 두지 않는다. 사람의 위치가 주소와 방문 기록에 남지 않게 한다
    const [nearbyLocation, setNearbyLocation] = useState(null);
    const {openDialog, dialogProps} = useTrainerDialog();
    const {isLocating, requestLocation, agreementModalProps} = useDeviceLocationRequest({
        failedConfirm: locationFailedConfirm,
        onDenied: variant !== 'trainer' ? undefined : () => openDialog({
            title: '위치 권한이 꺼져 있어요',
            description: '위치를 허용하면 가까운 센터를 찾을 수 있어요.\n센터 이름으로 직접 검색해도 돼요.',
            confirmLabel: '이름으로 검색',
            // 창이 닫히며 초점을 돌려놓은 뒤에 검색칸으로 옮긴다
            onConfirm: () => setTimeout(() => document.querySelector('form[role=search] input')?.focus(), 300),
        }),
    });

    const goBack = useGoBack('/sign-up');
    const {data, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['centers', form, nearbyLocation],
        queryFn: ({pageParam}) => centersApi.index({...form, ...(nearbyLocation === null ? {} : {...nearbyLocation, is_device_location: 1}), page: pageParam}, variant === 'user' ? {skipErrorPage: true} : undefined).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        // 가입의 실패 창은 끊긴 때의 '다시 시도'에도 다시 떠야 해서 멈추지 않고 보낸다
        networkMode: variant === 'user' ? 'always' : 'online',
    });

    // Figma '센터 찾기 / 목록 불러오기 실패' (1836:24232). 회원앱 가입만. 다른 화면은 앱 오류 화면으로 간다
    const isListFailed = variant === 'user' && isError && !data;
    useEffect(() => {
        if (!isListFailed) return;
        showConfirm({title: '센터 목록을 불러오지 못했어요', description: '인터넷 연결을 확인한 뒤 다시 시도해 주세요.', cancelLabel: '돌아가기', confirmLabel: '다시 시도'}).then(answer => {
            if (answer) refetch();
            if (answer === false) goBack();
        });
    // 실패할 때 한 번만 띄운다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isListFailed]);

    // 검색하면 새 목록의 첫 센터가 골라진다
    const searchCenters = (event) => {
        setSelectedCenter(null);
        search(event);
    };

    // 내 주변보기. 누를 때마다 위치를 다시 묻고, 새 목록의 첫 센터(가장 가까운 센터)가 골라진다. 받지 못하면 알림을 띄운다 (useDeviceLocationRequest)
    const showNearbyCenters = async () => {
        const location = await requestLocation();
        if (location === null) return;

        setSelectedCenter(null);
        setNearbyLocation(location);
    };

    if (!data) {
        return (
            <>
                <SearchBox value={searchTerm} onChange={onWordChange} onSubmit={searchCenters}/>
                <NearbyButton onClick={showNearbyCenters} isLocating={isLocating}/>
                {/* 목록을 받는 동안과 받은 뒤에 같은 자리에 둔다. 동의 모달이 열려 있을 때 목록이 와도 모달이 다시 만들어지지 않는다 */}
                <LocationAgreementModal {...agreementModalProps}/>
                <TrainerDialog {...dialogProps}/>
                {/* 실패 창을 딤이나 뒤로가기로 닫아도 다시 받을 수 있게 둔다 */}
                {isListFailed ? (
                    <div className="mt-[90px] text-center">
                        <p className={`font-bold ${labelLargeClassName} ${primaryTextClassName}`}>센터 목록을 불러오지 못했어요</p>
                        <button type="button" onClick={() => refetch()} className={`mt-[12px] cursor-pointer font-bold underline touch-target relative ${primaryTextClassName}`}>다시 시도</button>
                    </div>
                ) : <CenterListSkeleton/>}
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
            <TrainerDialog {...dialogProps}/>

            {isEmpty ? (
                variant === 'trainer' ? (
                    // Figma 09a 센터 검색 · 결과 없음
                    <div className="mt-[70px] text-center">
                        <p className={`font-bold ${labelLargeClassName} ${primaryTextClassName}`}>검색 결과가 없어요</p>
                        <EmptyNotice className="mt-[12px]">센터 이름을 확인하거나 주변 센터를 찾아보세요.</EmptyNotice>
                    </div>
                ) : (
                    // Figma '센터 찾기 / 검색 결과 없음' (1836:27420)
                    <div className="mt-[90px] text-center">
                        <p className={`font-bold ${labelLargeClassName} ${primaryTextClassName}`}>일치하는 헬스장이 없어요</p>
                        <EmptyNotice className="mt-[12px] whitespace-pre-line">{'이름이나 지점명을 다시 확인해 주세요.\n내 주변의 센터를 찾아볼 수도 있어요.'}</EmptyNotice>
                    </div>
                )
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

            {/* Figma 에서 화면 아래에 붙은 버튼 띠 */}
            <div className={submitBarClassName}>
                {currentCenter ? (
                    // 회원앱 문구는 고른 센터 이름을 따른다 (Figma: 스트롱핏 강남점으로 계속). 이름이 길면 말줄임한다
                    <Link href={`${variantOption.submitHref}?center_id=${currentCenter.id}`} className={`h-[52px] w-full ${variantOption.buttonClassName} ${variantOption.textSizeClassName}`}>
                        <span className="min-w-0 truncate">
                            {variantOption.getSubmitLabel(currentCenter)}
                        </span>
                    </Link>
                ) : variant !== 'trainer' ? (
                    <button type="button" onClick={() => {
                        const input = document.querySelector('form[role="search"] input');
                        input.focus();
                        input.select();
                    }} className={`h-[52px] w-full ${variantOption.buttonClassName} ${variantOption.textSizeClassName}`}>다시 검색하기</button>
                ) : (
                    // 고를 센터가 없으면 누를 수 없다. 회원앱은 고르지 않은 상태의 문구가 Figma 에 없어 계속으로 둔다
                    <button type="button" disabled className={`h-[52px] w-full ${disabledPrimaryButtonClassName} ${variantOption.textSizeClassName}`}>{variantOption.emptyLabel}</button>
                )}
            </div>
        </>
    );
}

// variant: user(회원앱 가입), userChange(회원앱 마이 헬스장 변경), trainer(트레이너앱 헬스장 추가)
export default function CenterSelectForm({variant = 'user'}) {
    return (
        <Suspense fallback={<CenterSelectFormSkeleton/>}>
            <CenterSelectFormContent variant={variant}/>
        </Suspense>
    );
}
