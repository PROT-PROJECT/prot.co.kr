import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import KakaoMap from "@/components/app/KakaoMap";
import Skeleton from "@/components/app/Skeleton";
import useGrantedDeviceLocation from "@/hooks/useGrantedDeviceLocation";
import {getKakaoMapDirectionsUrl, openKakaoMapLink} from "@/lib/util/kakaoMap";
import {formatClosedDays, formatTodayHour} from "@/lib/util/utils";

// 헬스장(센터) 목록 카드. 누르면 고른 카드가 펼쳐져 지도, 주소, 영업시간이 보인다
// Figma PROT / Card 의 펼친 선택 모습(Gym details)과 접힌 기본 모습(Content 5, 6). 문의/건의의 헬스장변경 시트(1:5503)와 가입 센터 선택(1:4053)이 같이 쓴다
// 펼친 내용(detail)이 있는 센터만 펼친 내용을 그린다. API 센터는 toGymCardItem 이 늘 채운다
// 거리(distance)는 위치를 보낸 센터 목록에만 있어서 없으면 거리 줄을 그리지 않는다 (02 프론트 연동 때 바꿀 것)
const imagePath = '/images/user-gym-card';

/*
 * API 센터(CenterResource)를 카드 값으로 바꾼다. 센터 목록(GET /api/centers)과 문의할 헬스장 목록(GET /api/inquiries/centers)을 그리는 화면이 쓴다
 * 거리는 km (0.4km), 영업시간 줄은 오늘 운영 시간(today_hour)과 휴무 요일(hours)이다 (영업 06:00 - 24:00 / 휴무 없음). 휴무 요일끼리 쉼표로 이어서 그 앞은 / 로 나눈다 (사용자 지시 12-07)
 * 헬스장 가입 코드는 회원 API 에 없어 코드 줄을 그리지 않는다 (00-4)
 * 지도 좌표(location)는 대표가 위치를 넣지 않은 센터(위도, 경도 중 하나라도 없음)면 null 이다
 */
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

// 다크 시안 카드는 위쪽 안에 흰 5% 1px 선(inset 그림자)과 바깥 그림자가 있다
const darkCardShadowClassName = 'dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05),0px_4px_12px_0px_rgba(20,20,20,0.2)]';

// 펼친 선택 모습. 테두리 안 여백은 출력의 대체값(1.143)에 테두리가 더해져 있어서 변수 이름의 값(0.143)을 쓴다
const selectedCardClassName = `border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default-alpha-10)] p-[0.143px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] ${darkCardShadowClassName}`;

// 접힌 기본 모습 (Content 5, 6)
const otherCardClassName = `border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${darkCardShadowClassName}`;

// 화면마다 다른 펼친 카드 모양
// change: 헬스장변경 시트 (Gym details 32). 그림자, 화살표 바탕, 길찾기 버튼이 없다
// select: 가입 센터 선택 (Gym details 4). 밝은 시안 그림자, 화살표 바탕(Icon Button 3), 길찾기 버튼이 있다
const variants = {
    change: {selectedShadowClassName: '', selectedChevronBoxClassName: '', hasDirectionsButton: false},
    select: {
        selectedShadowClassName: 'shadow-[0px_6px_16px_0px_rgba(106,106,106,0.1)]',
        selectedChevronBoxClassName: 'bg-[var(--prot-color-brand-primary-alpha-4)] p-[6px] dark:bg-[var(--prot-dark-brand-tint)]',
        hasDirectionsButton: true,
    },
};

// 펼친 카드의 지도 칸 (Figma 160px). 카카오 지도를 불러오는 동안은 이 바탕이 보인다
const mapBoxClassName = 'h-[160px] bg-[var(--prot-color-supporting-e6e8ec)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 지도 확대 단계. 센터 둘레 길 몇 개가 보이는 크기다 (카카오 지도 level, 작을수록 가깝다)
const mapLevel = 3;

// 카드 머리 줄 (센터명, 거리, 화살표). 불러오는 중 자리(GymCardSkeleton)도 같은 여백을 쓴다
const cardHeaderClassName = 'flex w-full items-center gap-[var(--prot-shared-itemspacing-12,12px)] p-[var(--prot-shared-paddingleft-14,14px)] text-left';

// 펼친 카드 아래 주소, 영업시간 줄
const detailTextRowClassName = 'flex items-center justify-between gap-[var(--prot-shared-itemspacing-10,10px)] pt-[var(--prot-shared-paddingtop-10,10px)] pr-[var(--prot-shared-paddingright-13-989999771118164,13.99px)] pb-[var(--prot-shared-paddingbottom-14,14px)] pl-[var(--prot-shared-paddingleft-14,14px)]';

// 펼친 카드의 길찾기 버튼 모양. PROT / Button (Kind=Secondary, Size=Small). Figma 수정본은 글자가 Label small SemiBold(12px)다 (헬스장 추가 다크 시안만 예전 14px Bold 라 밝은 시안을 따른다)
const directionsButtonClassName = `flex h-[37.143px] w-[62.143px] flex-none items-center justify-center rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-center font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

// 펼친 카드의 길찾기 버튼 (센터 선택 1:4053). Figma 에 연결이 없어 사용자 지시(11-25)로 카카오맵 길찾기를 연다 (정해야할것 확정된 것 회원-1 일부)
// 도착지가 센터인 길찾기이고, 좌표가 없는 센터는 주소 검색 결과다 (getKakaoMapDirectionsUrl). 브라우저는 새 창으로 열고 앱은 지금 웹뷰를 카카오맵으로 옮긴다 (openKakaoMapLink)
// 위치 권한을 이미 받은 사람이면 내 위치를 출발지로 넣는다 (사용자 지시 11-25). 권한 창은 띄우지 않고, 권한이 없거나 위치를 받기 전이면 출발지 없이 연다
// 버튼이 37px 이라 보이는 크기는 두고 누르는 영역만 넓힌다 (touch-target)
function DirectionsButton({name, detail}) {
    // 주소 검색 결과를 여는 센터(좌표 없음)는 출발지를 쓰지 않아 위치를 받지 않는다
    const origin = useGrantedDeviceLocation(detail.location !== null);
    const href = getKakaoMapDirectionsUrl({name, location: detail.location, address: detail.address, origin});

    return (
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={openKakaoMapLink} className={`relative cursor-pointer touch-target ${directionsButtonClassName}`}>길찾기</a>
    );
}

// 펼친 카드의 위를 가리키는 화살표. 바탕은 화면(variant)마다 다르다
function SelectedChevron({variantStyle}) {
    return (
        <span className={`flex size-[30px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-30,30px)] ${variantStyle.selectedChevronBoxClassName}`}>
            {/* 펼친 카드의 화살표는 다크 시안에서도 같은 그림이라 다크 파일이 없다 */}
            <Img className="flex-none -rotate-90" src={`${imagePath}/icon_chevron_up.svg`} width={18} height={18} alt=""/>
        </span>
    );
}

// 펼친 카드 지도의 위치 표시. Figma 는 38px 상자를 45도 돌려 핀 모양을 만들고 아래에 흐린 그림자를 둔다. 칸의 아래 가운데가 센터 좌표다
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

// 펼친 카드의 지도, 주소, 영업시간 (select 는 길찾기 버튼까지)
// 지도는 센터 좌표(detail.location)를 가운데로 둔 카카오 지도이고 센터 자리에 위치 표시를 놓는다. 끌거나 확대할 수 없어 목록 스크롤을 막지 않는다 (사용자 지시 11-25)
// 좌표가 없는 센터(대표가 위치를 넣지 않은 센터)는 지도 칸에 안내 한 줄을 둔다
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

// 접힌 카드의 아래를 가리키는 화살표
const collapsedChevron = (
    <span className="flex size-[30px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-30,30px)]">
        <ThemeImg className="flex-none rotate-90" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
    </span>
);

// 불러오는 중 카드 자리. 센터명은 글자 막대로, 펼친 카드(isSelected)는 지도 칸과 주소, 영업시간 막대까지 그린다
// 목록 첫 카드는 처음부터 골라진 모습이라, 펼친 카드는 선택 테두리, 위 화살표, 길찾기 버튼까지 실제 카드와 같게 그린다
// 거리 줄은 위치를 보내지 않는 지금 목록에 없어서 그리지 않는다
// isSelected: 펼친 카드인지, variant: change | select (GymCard 와 같다)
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
                        {/* 센터를 받기 전이라 같은 모양만 그리고 누를 수 없다 */}
                        {variantStyle.hasDirectionsButton && <span aria-hidden="true" className={directionsButtonClassName}>길찾기</span>}
                    </div>
                </div>
            )}
        </li>
    );
}

// gym: 센터 {id, name, distance(글자 또는 null), detail?, code?} (API 센터는 toGymCardItem 으로 바꿔 넘긴다), isSelected: 고른 센터인지, onSelect: 카드를 눌렀을 때, variant: change | select
export default function GymCard({gym, isSelected, onSelect, variant}) {
    const variantStyle = variants[variant];
    const hasDistance = gym.distance !== null;

    return (
        <li className={`overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border ${isSelected ? `${selectedCardClassName} ${variantStyle.selectedShadowClassName}` : otherCardClassName}`}>
            <button type="button" aria-pressed={isSelected} onClick={onSelect} className={`cursor-pointer ${cardHeaderClassName}`}>
                {gym.code && (
                    // PROT / Icon Button (Kind=Icon Button 4)
                    <span className="flex size-[44px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-12,12px)] bg-[var(--prot-color-surface-canvas)] p-[12px] dark:bg-[var(--prot-dark-background-secondary)]">
                        <ThemeImg className="flex-none" src={`${imagePath}/icon_code.svg`} darkSrc={`${imagePath}/icon_code_dark.svg`} width={20} height={20} alt=""/>
                    </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-3-009999990463257,3.01px)]">
                    {/* 센터명은 API 값이라 길면 줄을 바꾼다 */}
                    <span className={`font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{gym.name}</span>
                    {(hasDistance || gym.code) && (
                        <span className="flex items-start gap-[var(--prot-shared-itemspacing-8,8px)]">
                            {hasDistance && (
                                // 위치 아이콘은 거리 글자 가운데에 맞춘다. Figma 의 펼친 카드와 코드가 있는 카드(Content 6)는 아이콘이 글자 위쪽에 붙어 있지만, 줄이 어긋나 보여 접힌 카드(Content 5)처럼 가운데로 맞춘다 (사용자 지시 12-07)
                                <span className="flex h-[20px] flex-none items-center gap-[var(--prot-shared-itemspacing-3-0199999809265137,3.02px)]">
                                    <ThemeImg className="flex-none" src="/images/app-common/icon_pin.svg" darkSrc="/images/app-common/icon_pin_dark.svg" width={11} height={11} alt=""/>
                                    <span className={`font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{gym.distance}</span>
                                </span>
                            )}
                            {gym.code && <span className={`font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>코드 {gym.code}</span>}
                        </span>
                    )}
                </span>
                {/* 오른쪽 화살표 그림을 돌려서 펼친 카드는 위, 접힌 카드는 아래를 가리킨다 */}
                {isSelected ? <SelectedChevron variantStyle={variantStyle}/> : collapsedChevron}
            </button>
            {isSelected && gym.detail && <GymDetail name={gym.name} detail={gym.detail} hasDirectionsButton={variantStyle.hasDirectionsButton}/>}
        </li>
    );
}
