'use client';

import {useRouter} from "next/navigation";
import {useId, useState} from "react";
import {redirect} from "next/navigation";
import ThemeImg from "@/components/ThemeImg";
import ContactRequiredModal from "@/components/user/ContactRequiredModal";
import useAuth from "@/hooks/useAuth";
import {showConfirm} from "@/lib/util/dialog";
import CenterAgreementModal from "@/components/app/CenterAgreementModal";
import CenterModal from "@/components/app/CenterModal";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {DoneCheckBadge, InitialInfoCard, modalButtonClassName, modalPrimaryButtonClassName, StateModalHeading, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {getNameInitial} from "@/lib/util/utils";
import CenterDetailSheet from "@/components/app/CenterDetailSheet";
import Skeleton from "@/components/app/Skeleton";
import useExitFlow from "@/hooks/useExitFlow";
import useGoBack from "@/hooks/useGoBack";
import useMapCenterQuery from "@/hooks/useMapCenterQuery";
import useSelectCenterMutation from "@/hooks/useSelectCenterMutation";

// 길찾기 화면 아래 리스트로 보기 버튼, 센터 카드와 그 카드가 띄우는 자세히보기 바텀시트. Figma 길찾기(1:3831), 다크(31:21990) 의 View toggle, Card(Gym details 16) 기준
// Figma 프로토타입: 카드 아래 버튼 줄(I31:46694;80:4191) 전체가 자세히보기(1:3944)를 띄운다. 자세히 보기, 이 센터 선택하기 두 버튼 모두 이 줄 안에 있어서 둘 다 시트를 띄운다
// 시트는 홈의 자세히보기와 내용이 같아 CenterDetailSheet 를 쓰고, 아래 이 센터 선택하기 버튼 줄만 더한다
// 카드 테두리 안 여백은 출력의 대체값(15.143)에 테두리가 더해져 있어서 변수 이름의 값(14.143)을 쓴다
// 카드의 센터는 센터 고르기 화면이 주소로 넘긴 center_id 의 자세히보기(GET /api/centers/{center})다. center_id 가 없으면 센터 고르기 화면(fallbackHref)으로 보낸다
// 거리는 위치를 보낸 응답에만 있어서 없으면 거리 줄을 그리지 않는다 (내 위치 연동 전이라 지금은 늘 없다)
const imagePath = '/images/user-sign-up-flow';

// 카드 아래 두 버튼 (PROT / Button, Size=Medium). Figma 수정본은 둘 다 SemiBold 12px 다
const buttonClassName = 'flex h-[42px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

/*
 * 카드 모습. center 가 없으면(불러오는 중, 주소를 읽기 전) 센터명과 주소 자리를 상자로 그린다. 아이콘, 버튼은 데이터와 상관없어 그대로 그린다
 * center: 센터 자세히보기 응답, isSheetOpen: 시트가 열렸는지, onOpenSheet: 카드 버튼을 눌렀을 때 (불러오는 중 모습에서는 주지 않는다)
 * fallbackHref: 리스트로 보기가 돌아갈 기록이 없을 때 갈 센터 고르기 화면 (머리줄 뒤로가기와 같다)
 */
export function CenterMapCardView({center, isSheetOpen = false, onOpenSheet, fallbackHref}) {
    // 리스트로 보기는 Figma 에 연결이 없어서 머리줄 뒤로가기처럼 이 화면으로 온 센터 고르기 목록으로 돌아간다 (사용자 지시 11-25, 정해야할것 확정된 것 회원-1 일부)
    //   목록의 검색어는 주소에 있어서 돌아가면 검색한 목록이 그대로 보인다. 데이터와 상관없어 불러오는 중에도 누를 수 있다
    const goBackToList = useGoBack(fallbackHref);

    return (
        // 리스트로 보기 버튼은 카드 바로 위에 둬서 센터명이 길어 카드가 높아져도 함께 올라간다
        // Figma 는 카드가 버튼 아래쪽 3.57px 를 덮지만 버튼이 카드에 붙어 보여서 12px 띄운다 (사용자 지시 11-25)
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(13.14px+env(safe-area-inset-bottom))] mx-auto flex max-w-[var(--app-max-width)] flex-col items-center px-[14px]">
            {/* PROT / Button. 보이는 높이는 Figma 40px 이고 누르는 영역만 44px 로 넓힌다. 수정본은 글자가 SemiBold 12px, 크기 117x40 이다 */}
            <button type="button" onClick={goBackToList} className="pointer-events-auto relative touch-target mb-[12px] flex h-[40px] w-[117px] cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-6,6px)] rounded-[100px] bg-[var(--prot-color-text-primary)] px-[14px] py-[var(--prot-shared-paddingtop-10,10px)] drop-shadow-[0px_6px_8px_rgba(18,18,18,0.35)] dark:border dark:border-[#606060] dark:bg-[#131313] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src={`${imagePath}/icon_list.svg`} darkSrc={`${imagePath}/icon_list_dark.svg`} width={13} height={13} alt=""/>
                <span className="text-center font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-surface-default)] dark:text-[color:var(--prot-dark-text-primary)]">리스트로 보기</span>
            </button>
            <div aria-busy={center ? undefined : 'true'} className="pointer-events-auto flex w-full flex-col gap-[var(--prot-shared-itemspacing-10,10px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] p-[14.143px] drop-shadow-[0px_14px_20px_rgba(18,18,18,0.22)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]">
                <div className="flex items-center gap-[var(--prot-shared-itemspacing-12,12px)]">
                    {/* PROT / Icon Button (Kind=Icon Button 7) */}
                    <span className="flex size-[50px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-brand-primary)] p-[14px] dark:bg-[var(--prot-dark-brand-primary)]">
                        <ThemeImg className="flex-none" src={`${imagePath}/icon_dumbbell.svg`} darkSrc={`${imagePath}/icon_dumbbell_dark.svg`} width={22} height={22} alt=""/>
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-3,3px)]">
                        {center ? (
                            <>
                                {/* 센터명, 주소는 API 값이라 길면 줄을 바꾼다 */}
                                <p className="wrap-anywhere font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{center.name}</p>
                                {center.distance !== null && (
                                    // Figma 거리 글자는 앞에 빈칸이 있어(" 0.4km") 아이콘과 그만큼 떨어져 있다
                                    // 아이콘은 Figma 에서 글자 위쪽에 붙어 있지만 줄이 어긋나 보여 글자 가운데에 맞춘다 (센터 목록 카드와 같게, 사용자 지시 12-07)
                                    <p className="flex h-[20px] items-center">
                                        <ThemeImg className="flex-none" src="/images/app-common/icon_pin.svg" darkSrc="/images/app-common/icon_pin_dark.svg" width={11} height={11} alt=""/>
                                        <span className={`font-normal whitespace-pre text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{` ${center.distance}km`}</span>
                                    </p>
                                )}
                                <p className={`wrap-anywhere font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{center.address}</p>
                            </>
                        ) : (
                            <>
                                <Skeleton className="my-[4px] h-[16px] w-[120px] rounded-[4px]"/>
                                <Skeleton className="my-[3px] h-[12px] w-[180px] max-w-full rounded-[4px]"/>
                            </>
                        )}
                    </div>
                </div>
                {/* 두 버튼은 Figma 폭(130.17px, 193.54px) 비율로 줄을 나눈다 */}
                <div className="grid grid-cols-[130.17fr_193.54fr] gap-[var(--prot-shared-itemspacing-8,8px)]">
                    {/* PROT / Button (Kind=Secondary, Size=Medium) */}
                    <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className={`${buttonClassName} border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                        자세히 보기
                    </button>
                    {/* PROT / Button (Kind=Primary, Size=Medium) */}
                    <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className={`${buttonClassName} bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}>
                        이 센터 선택하기
                    </button>
                </div>
            </div>
        </div>
    );
}

const unusableCenterMessage = '지금 이용할 수 없는 헬스장입니다.';

// fallbackHref: 주소에 center_id 가 없을 때 보낼 센터 고르기 화면 (리스트로 보기가 돌아갈 기록이 없을 때도 이 화면으로 간다)
// selectHref: 자세히보기 시트의 이 센터 선택하기가 끝나고 가는 화면 (회원앱 가입은 Figma 연결대로 홈 1:5768, 마이 헬스장 변경은 마이)
// flowPath: 센터를 고르는 흐름 화면들의 공통 주소. 센터를 고르는 흐름의 끝이라 이 아래 기록을 되감아 지워 selectHref 에서 뒤로가기로 흐름 화면에 돌아오지 않게 한다 (useExitFlow)
// 이 센터 선택하기는 헬스장에 개인정보를 제공하는 동의(CenterAgreementModal)를 받고 회원 센터 고르기(POST /api/center-users, useSelectCenterMutation)를 부른 뒤 selectHref 로 간다
export default function CenterMapCard({fallbackHref, selectHref, flowPath}) {
    const {centerId, centerQuery} = useMapCenterQuery();
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [isAgreementOpen, setIsAgreementOpen] = useState(false);
    const [isContactOpen, setIsContactOpen] = useState(false);
    const {user} = useAuth();
    const exitFlow = useExitFlow(flowPath);
    const router = useRouter();
    // 가입 흐름(홈으로 가는 선택)은 Figma '등록 완료'(1:5752) 창을 띄운 뒤 넘어간다
    const [isJoined, setIsJoined] = useState(false);
    // [센터 정보] 는 흐름을 벗어나지 않고 상세 시트를 보여 준다. 닫으면 완료 창으로 돌아온다
    const [isJoinedInfoOpen, setIsJoinedInfoOpen] = useState(false);
    // already_linked: 이미 연결해 둔 센터를 또 등록한 때 (Figma '센터 등록 / 이미 등록' 1837:44847)
    const finishSelect = async (data) => {
        if (data?.already_linked) {
            setIsAgreementOpen(false);
            const isHome = await showConfirm({title: '이미 등록된 센터예요', description: '이 센터에서 이용 중인 계정이 있어요.\n홈에서 회원권을 확인할 수 있어요.', cancelLabel: '센터 변경', confirmLabel: '홈으로'});
            return isHome ? exitFlow('/home') : router.replace(fallbackHref);
        }
        if (selectHref !== '/home') return exitFlow(selectHref);
        setIsAgreementOpen(false);
        setIsJoined(true);
    };
    const joinedTitleId = useId();
    const selectMutation = useSelectCenterMutation(finishSelect, {skipAlertMessages: [unusableCenterMessage]});

    if (!centerId) redirect(fallbackHref);
    // 불러오지 못하면(없는 센터 404, 서버 오류, 응답 없음) axios 가 회원앱 오류 화면으로 보내고 여기서는 그리지 않는다
    if (centerQuery.isError) return null;
    if (centerQuery.isPending) return <CenterMapCardView fallbackHref={fallbackHref}/>;

    const center = centerQuery.data;
    // 성공한 뒤에도(isSuccess) 다음 화면(홈, 마이)으로 넘어갈 때까지 막는다
    const isSelectPending = selectMutation.isPending || selectMutation.isSuccess;

    // Figma '센터 등록 / 연결 확인' (1837:44895)
    const askAgreement = async () => {
        const isConfirmed = await showConfirm({title: '이 센터에 등록할까요?', description: [center.name, center.address].filter(Boolean).join('\n'), cancelLabel: '취소', confirmLabel: '제공 동의 보기'});
        if (isConfirmed) setIsAgreementOpen(true);
    };

    // Figma '센터 선택 / 등록 불가' (1836:24244)
    const showUnusableCenter = async (error) => {
        if (error.response?.data?.message !== unusableCenterMessage) return;
        setIsAgreementOpen(false);
        const openedPath = window.location.pathname;
        await showConfirm({title: '이 센터에 등록할 수 없어요', description: '현재 신규 등록을 받지 않는 센터예요.\n다른 센터를 선택하거나 센터에 문의해 주세요.', cancelLabel: null, confirmLabel: '센터 다시 찾기'});
        // 푸시로 다른 화면에 간 때는 그 화면에 둔다
        if (window.location.pathname === openedPath) router.replace(fallbackHref);
    };

    // 선택하는 중에는 닫지 않는다. 닫아도 헬스장이 연결되고 다음 화면으로 넘어간다
    const closeAgreementUnlessSelecting = () => {
        if (!isSelectPending) setIsAgreementOpen(false);
    };

    return (
        <>
            <CenterMapCardView center={center} isSheetOpen={isSheetOpen} onOpenSheet={() => setIsSheetOpen(true)} fallbackHref={fallbackHref}/>
            <CenterDetailSheet
                isOpen={isSheetOpen}
                onClose={() => setIsSheetOpen(false)}
                centerId={center.id}
                // 번호 없는 회원은 번호 인증부터 한다 (카카오, Apple 로 가입)
                onSelect={() => (!user?.contact ? setIsContactOpen(true) : askAgreement())}
                isSelectPending={isSelectPending}
            />
            <ContactRequiredModal
                isOpen={isContactOpen}
                onClose={() => setIsContactOpen(false)}
                onVerified={() => {
                    setIsContactOpen(false);
                    askAgreement();
                }}
            />
            <CenterModal isOpen={isJoined && !isJoinedInfoOpen} onClose={() => exitFlow(selectHref)} labelledBy={joinedTitleId} dimClassName="bg-[rgba(0,0,0,0.45)]" panelClassName={stateModalPanelClassName}>
                <DoneCheckBadge/>
                <StateModalHeading titleId={joinedTitleId} title="센터 등록을 마쳤어요">이제 홈에서 운동을 시작할 수 있어요.</StateModalHeading>
                <InitialInfoCard initial={getNameInitial(center.name)} title={center.name} description={center.address}/>
                <div className={stateModalButtonRowClassName}>
                    <button type="button" onClick={() => setIsJoinedInfoOpen(true)} className={`${modalButtonClassName} ${secondaryButtonClassName}`}>센터 정보</button>
                    <button type="button" onClick={() => exitFlow(selectHref)} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>홈으로</button>
                </div>
            </CenterModal>
            <CenterDetailSheet isOpen={isJoinedInfoOpen} onClose={() => setIsJoinedInfoOpen(false)} centerId={center.id}/>
            <CenterAgreementModal
                isOpen={isAgreementOpen}
                onClose={closeAgreementUnlessSelecting}
                centerName={center.name}
                centerAddress={center.address}
                centerContact={center.contact}
                onAgree={() => selectMutation.mutate({center_id: center.id, agrees: {third_party: true}}, {onError: showUnusableCenter})}
                isAgreePending={isSelectPending}
            />
        </>
    );
}
