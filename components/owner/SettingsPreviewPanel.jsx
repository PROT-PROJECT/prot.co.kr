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

// 센터 미리보기 패널. Figma 설정01.1_센터 미리보기(1:15198), 다크(31:37713) 390x960
// Figma 프로토타입: 미리보기 버튼(31:70098)으로 화면 오른쪽 위에 붙어(TOP_RIGHT) 오른쪽에서 들어온다(MOVE_IN LEFT, 0.3초, EASE_OUT)
// 딤은 rgba(0,0,0,0.65) 이고 눌러도 닫히지 않는다(NONE). 닫기 X(1:15201)는 CLOSE 다
// 안 내용은 회원앱 센터 자세히보기 시트(components/app/CenterDetailSheet)와 같은 Figma 카드(Content 40, Gym details 41)인데,
//   그 부품은 바텀시트 틀과 한 파일로 묶여 있어 안 내용만 가져다 쓸 수 없어서 같은 짜임으로 다시 그렸다. 줄을 만드는 규칙(getCenterInfoRows)과 줄 아이콘(centerInfoIcons)은 같은 것을 쓴다
// 회원이 볼 모습을 저장 전에 보는 화면이라 헬스장 정보 화면에 지금 입력한 값(preview)으로 그린다
//   센터명 카드의 영문 줄(STRONGFIT)은 컬럼이 없어 그리지 않는다(02-A). 카드는 회원앱 자세히보기와 같은 CenterPhotoCard 라, 헬스장 사진이 있으면 지금 올린 사진(저장 전 사진 포함)을 옆으로 끌어 넘겨 보고, 없으면 빨간 브랜드색 카드다 (사용자 지시 11-26, 정해야할것 연동-8)
//   시간 줄은 운영 시간 입력값의 오늘 요일 줄과 휴무 요일이다. 회원앱은 공휴일이면 공휴일 줄을 쓰지만 미리보기는 공휴일인지 알 수 없어 요일 줄을 쓴다
//   전화 줄 아래 문구는 저장된 상담 시간(GET /api/owner/center-hours?type=CONSULTATION, 02-D), 이용권 안내는 노출을 켠 회원권 상품(GET /api/owner/membership-products, 02-C)으로 만든다
//   이 둘은 열 때 받고, 받는 동안 그 자리에 스켈레톤을 둔다. 받지 못하면 그 자리를 비운다

const sectionTitleClassName = `px-[10px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const infoDescriptionClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// Figma 에서 첫 줄만 이름이 Medium, 가격이 ExtraBold 강조색이다. 다크 시안은 모두 text/primary 다
const firstMembershipNameClassName = 'font-medium';
const firstMembershipPriceClassName = 'font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';
const membershipNameClassName = 'font-normal';
const membershipPriceClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 받기 전 이용권 줄 자리 수 (Figma 줄 2개)
const skeletonMembershipCount = 2;

// isOpen: 열림 여부, onClose: 닫기 X 를 눌렀을 때
// preview: 헬스장 정보 입력값 {name, address, contact, photos([{key, url}]), today_hour, hours, facilities(이름 배열)}. 시간 줄 값은 CenterResource 모양이다
export default function SettingsPreviewPanel({isOpen, onClose, preview}) {
    const titleId = useId();
    const consultationHoursQuery = useOwnerCenterHoursQuery(CenterHourType.CONSULTATION, {enabled: isOpen});
    const membershipsQuery = useOwnerMembershipProductsQuery({enabled: isOpen});
    const visibleMemberships = membershipsQuery.isSuccess ? membershipsQuery.data.filter(membership => membership.is_visible === 1) : [];

    // 상담 시간을 받기 전에는 전화 줄 아래 문구 자리에 스켈레톤을 그리고, 받지 못하면 문구 없이 둔다
    const infoRows = getCenterInfoRows({...preview, consultation_hours: consultationHoursQuery.isSuccess ? consultationHoursQuery.data : null});

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.65)]"
            labelledBy={titleId}
            panelClassName="w-[390px] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]"
            resetScrollOnOpen
        >
            <div className="flex flex-col gap-[20px] p-[20px]">
                {/* Figma 아래 테두리(0.684px)는 아래 여백 12px 안에 그려져 있다 */}
                <div className="flex items-center justify-between gap-[12px] border-b-[0.684px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pb-[11.316px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                    <h2 id={titleId} className={`whitespace-nowrap ${dialogTitleClassName}`}>미리 보기</h2>
                    <OwnerPanelCloseButton onClick={onClose}/>
                </div>

                <div>
                    {/* PROT / Card (Kind=Content 40) */}
                    <CenterPhotoCard name={preview.name} photos={preview.photos} isShown={isOpen} className="mt-[0.707px]"/>

                    {/* PROT / Card (Kind=Gym details 41). Figma 는 카드를 좌우 0.43px 씩 넓게 그렸다 */}
                    <ul className={`-mx-[0.43px] mt-[8.58px] flex flex-col ${glassCardClassName}`}>
                        {infoRows.map(row => (
                            <li key={row.key} className="flex items-start gap-[var(--prot-shared-itemspacing-12,12px)] border-b-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[var(--prot-shared-paddingleft-16,16px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[14px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                                <span className="flex size-[32px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-surface-canvas)] p-[8px] dark:bg-[var(--prot-dark-background-secondary)]">
                                    <ThemeImg className="flex-none" src={centerInfoIcons[row.key].src} darkSrc={centerInfoIcons[row.key].darkSrc} width={16} height={16} alt=""/>
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]">
                                    {/* 주소는 입력값이라 길면 줄을 바꾼다 */}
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
                        {/* Figma 는 줄 높이를 62.29px 로 잡고 67.14px 칸을 넘치게 그려서, 보이는 줄 간격이 3.143px 이다. 같은 자리에 오도록 줄 높이는 칸 높이를 따르고 간격을 3.143px 로 둔다 */}
                        {preview.facilities.length > 0 ? (
                            <ul className="mt-[7.721px] grid grid-cols-4 gap-x-[8px] gap-y-[3.143px]">
                                {preview.facilities.map(facility => (
                                    <li key={facility} className="flex min-w-0 flex-col items-center gap-[4px] rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[9.571px] pb-[9.571px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                                        <span className="flex size-[24px] flex-none items-center justify-center rounded-[8px] bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-brand-tint)]">
                                            <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">✓</span>
                                        </span>
                                        {/* 시설 이름은 대표가 넣는 값(최대 20자)이라 길면 줄을 바꾼다 */}
                                        <span className={`w-full text-center font-bold wrap-anywhere text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${primaryTextClassName}`}>{facility}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <EmptyNotice className="mt-[7.721px] px-[10px]">등록된 편의시설이 없어요</EmptyNotice>
                        )}
                    </section>

                    {/* Figma 이용권 안내 묶음은 폭 346px 이라 오른쪽이 4px 비어 있다 */}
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
                            // PROT / Card (Kind=Content 122). Figma 양 끝 정렬이라 이름과 가격 사이 간격 값은 쓰지 않고 글자가 길 때 붙지 않게 12px 를 둔다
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
