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

// 센터 자세히보기 바텀시트. Figma 자세히보기(1:4387), 다크 자세히보기(31:22508) 390x607.5 기준
// Figma 프로토타입: 화면 아래 가운데에 붙고(BOTTOM_CENTER) 아래에서 올라온다(MOVE_IN TOP, 0.3초, EASE_OUT)
// 딤은 rgba(0,0,0,0.4) 다. 손잡이와 그 주변 터치 영역을 누르면 닫힌다(CLOSE). 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet)
// 좌표는 시트 안 스크롤 영역(시트 y 28.08) 기준이다
// 테두리가 있는 상자는 출력의 padding 대체값에 테두리 두께가 더해져 있어서(14.571 = 14 + 0.571) 변수 이름의 값으로 쓴다
// 내용은 센터 자세히보기(GET /api/centers/{center})로 그린다. 열 때 centerId 로 부른다
//   이름 위 영문 줄(STRONGFIT)과 주소 아래 찾아오는 길 문구는 값이 없어 그리지 않는다 (02-A)
//   센터명 카드는 센터 사진(photo_imgs)이 있으면 사진을 옆으로 밀어 넘겨 보고, 없으면 빨간 브랜드색 카드다 (CenterPhotoCard, 사용자 지시 11-26, 정해야할것 연동-8)
//   시간 줄은 오늘 운영 시간(today_hour)과 휴무 요일(hours), 전화 줄 아래 문구는 상담 시간(consultation_hours)으로 만든다 (02-D)
//   편의시설은 센터가 등록한 시설만 체크 칸으로 그리고 없는 시설 칸(골프, 수영장)은 그리지 않는다 (02-B)
//   이용권 안내는 노출한 회원권 상품(membership_products)만 그리고 PT 줄은 그리지 않는다 (02-C)

const iconPath = '/images/user-center-sheet';

const titleTextClassName = 'font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const descriptionTextClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// PROT / Card (Kind=Gym details 41). 다크 시안은 그림자가 더 진하고 위쪽 안쪽 그림자가 있다
const infoCardClassName = 'mx-[21.57px] mt-[8.58px] flex flex-col rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const infoRowClassName = 'flex min-h-[88px] items-center gap-[var(--prot-shared-itemspacing-12,12px)] border-b-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[var(--prot-shared-paddingleft-16,16px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[14px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]';

const infoIconBoxClassName = 'flex size-[32px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-surface-canvas)] p-[8px] dark:bg-[var(--prot-dark-background-secondary)]';

const infoTextBoxClassName = 'flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]';

// 주소, 시간, 전화 줄의 아이콘 (getCenterInfoRows 의 key). 대표 웹 센터 미리보기도 같이 쓴다
export const centerInfoIcons = {
    address: {src: `${iconPath}/icon_location.svg`, darkSrc: `${iconPath}/icon_location_dark.svg`},
    hours: {src: `${iconPath}/icon_clock.svg`, darkSrc: `${iconPath}/icon_clock_dark.svg`},
    phone: {src: `${iconPath}/icon_phone.svg`, darkSrc: `${iconPath}/icon_phone_dark.svg`},
};

// 편의시설 칸, 표시 글자 색 (Figma 의 있는 시설 칸)
const facilityCellClassName = 'flex min-w-0 flex-col items-center gap-[var(--prot-shared-itemspacing-4,4px)] rounded-[var(--prot-shared-cornerradius-12,12px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[9.571px] pb-[9.571px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// Figma 는 줄 높이를 62.29px 로 잡고 67.14px 칸을 넘치게 그려서, 보이는 줄 간격이 3.143px 이다. 같은 자리에 오도록 줄 높이는 칸 높이를 따르고 간격을 3.143px 로 둔다

// 시설 이름은 대표가 직접 넣는 값이라 아는 말이 들어 있으면 그림을 고르고 모르면 ✓ 다
const facilityIcons = [[/PT|헬스|웨이트/i, '🏋️'], [/샤워/, '🚿'], [/사우나|찜질/, '🧖'], [/주차/, '🅿️'], [/락커|라커|사물함/, '🔐'], [/GX|요가|필라테스|그룹/i, '🤸'], [/수영/, '🏊'], [/골프/, '⛳'], [/와이파이|wi-?fi/i, '📶'], [/수건|타월|운동복/, '👕']];
const getFacilityIcon = (name) => facilityIcons.find(([pattern]) => pattern.test(name))?.[1] ?? '✓';

const facilityGridClassName = 'mt-[7.72px] grid grid-cols-4 gap-x-[8px] gap-y-[3.143px]';

// PROT / Card (Kind=Content 17)
const membershipCardClassName = 'flex flex-col gap-[var(--prot-shared-itemspacing-6,6px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[13.571px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// Figma 에서 첫 줄만 이름이 굵고 가격이 강조색이다
const emphasizedNameClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const emphasizedPriceClassName = 'font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';
const nameClassName = 'font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const priceClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const sectionTitleClassName = 'px-[var(--prot-shared-paddingleft-10,10px)] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const facilitySectionClassName = 'mx-[22px] mt-[32px]';

const membershipSectionClassName = 'mx-[22px] mt-[11.851px] flex flex-col gap-[var(--prot-shared-itemspacing-13,13px)]';

// 시트 안 내용 (센터명 카드, 주소, 시간, 전화, 편의시설, 이용권 안내). isOpen: 시트가 열렸는지 (열 때마다 센터 사진을 첫 장으로 되돌린다)
function CenterDetailContent({center, titleId, isOpen}) {
    const photos = center.photo_imgs.map(photo => ({key: photo.id, url: photo.url}));

    return (
        <>
            {/* PROT / Card (Kind=Content 40). 센터명은 시트 제목이다 */}
            <CenterPhotoCard name={center.name} photos={photos} nameAs="h2" nameId={titleId} isShown={isOpen} className="mx-[22px]"/>

            <ul className={infoCardClassName}>
                {getCenterInfoRows(center).map(row => (
                    <li key={row.key} className={infoRowClassName}>
                        <span className={infoIconBoxClassName}>
                            <ThemeImg className="flex-none" src={centerInfoIcons[row.key].src} darkSrc={centerInfoIcons[row.key].darkSrc} width={16} height={16} alt=""/>
                        </span>
                        <span className={infoTextBoxClassName}>
                            {/* 주소는 API 값이라 길면 줄을 바꾼다 */}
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
                                    <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">{getFacilityIcon(facility.name)}</span>
                                </span>
                                {/* 시설 이름은 대표가 넣는 값(최대 20자)이라 길면 줄을 바꾼다 */}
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

// 불러오는 중 시트 안 모습. 섹션 제목과 아이콘은 그대로 그리고 데이터 자리만 상자로 그린다
// 주소 줄은 설명 없이 한 줄, 시간과 전화 줄은 두 줄이다. 편의시설은 한 줄(4칸), 이용권은 3줄을 그린다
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

// isOpen: 열림 여부, onClose: 닫기 (손잡이, 딤, 끌어내리기)
// centerId: 보여 줄 센터 id. 시트를 열 때 자세히보기를 부른다 (같은 센터는 길찾기 카드와 같은 쿼리라 다시 부르지 않는다)
// 아래 이 센터 선택하기 버튼 줄은 onSelect 를 주면 그린다
//   onSelect: 누르면 부를 함수 (회원앱 길찾기의 회원 센터 고르기 POST /api/center-users). isSelectPending 이 true 인 동안 누를 수 없다
//   Figma 길찾기의 자세히보기(1:3944, 다크 31:22103, 390x694.07)는 이 시트(1:4387)와 내용이 같고 아래 버튼 줄(1:4050)만 더해져 있다
//   스크롤 영역 높이(579.42px)는 같고 시트가 버튼 줄 높이(86.57px)만큼 높다
// 아래 안전 영역(홈 인디케이터 자리)은 시트 높이에 더해 스크롤 영역 높이를 그대로 두고, 버튼 줄이 있으면 버튼 줄 바탕이, 없으면 시트 바탕이 채운다 (버튼 줄은 다크 시안 바탕색이 시트와 다르다)
export default function CenterDetailSheet({isOpen, onClose, centerId, onSelect, isSelectPending = false}) {
    const titleId = useId();
    const hasSelectButton = Boolean(onSelect);

    const {data: center, isLoading} = useCenterQuery(centerId, {enabled: isOpen});
    // PROT / Button (Kind=Primary, Size=Medium). 누르는 동안은 Disabled 모습이다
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

            {/* Figma 도 시트 높이를 고정하고 안쪽을 스크롤한다. 열기 전(아직 부르지 않음)과 불러오는 중은 같은 자리 모습이다 */}
            <div className="min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain">
                {center && !isLoading ? <CenterDetailContent center={center} titleId={titleId} isOpen={isOpen}/> : <CenterDetailContentSkeleton/>}
            </div>

            {hasSelectButton && (
                // Figma 자세히보기(1:3944) 아래 버튼 줄. 위 테두리 0.571px 를 뺀 위 여백은 변수 이름의 값(14px)이다 (회원앱 가입은 Figma 연결대로 홈 1:5768, 마이 헬스장 변경은 마이)
                <div className="flex flex-none border-t-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[var(--prot-shared-paddingleft-22,22px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[calc(var(--prot-shared-paddingbottom-24,24px)+env(safe-area-inset-bottom))] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                    <button type="button" onClick={onSelect} disabled={isSelectPending} className={selectButtonClassName}>
                        이 센터 선택하기
                    </button>
                </div>
            )}

            {/* Figma 손잡이 터치 영역(161:20127). 손잡이(1:4389) 를 덮고 있어서 둘 다 이 버튼으로 닫힌다 */}
            <button type="button" aria-label="닫기" onClick={onClose} className="absolute top-[0.04px] left-1/2 h-[24px] w-[64px] -translate-x-1/2 cursor-pointer"/>
        </BottomSheet>
    );
}
