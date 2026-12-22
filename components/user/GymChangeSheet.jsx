'use client';

import {useEffect, useId, useState} from "react";
import Link from "next/link";
import BottomSheet from "@/components/app/BottomSheet";
import EmptyNotice from "@/components/app/EmptyNotice";
import GymCard, {GymCardSkeleton, toGymCardItem} from "@/components/app/GymCard";
import {disabledPrimaryButtonClassName} from "@/components/app/commonClassNames";

// 회원앱 헬스장변경 바텀시트. Figma 헬스장변경(1:5503), 다크(31:25917) 390x487 기준
// Figma 프로토타입: 문의/건의(1:5379) 헬스장 카드의 헬스장 변경 영역이 띄운다. 화면 아래에 붙고(BOTTOM_CENTER) 아래에서 올라온다(MOVE_IN TOP, 0.3초, EASE_OUT)
// 마이(1:5194) 센터 줄(센터명과 아래 화살표)을 눌러도 이 시트를 띄워 지금 센터를 바꾼다. Figma 에 없는 연결이고 사용자 지시(11-25)로 더했다 (MypageGymChangeSheet)
// 딤은 검정 45% 다. 취소하기, 선택하기 버튼이 닫는다(CLOSE). 손잡이에는 연결이 없어서 누르는 동작이 없다. 딤을 누르거나 아래로 끌어내리면 취소하기처럼 닫힌다 (BottomSheet)
// Figma 도 시트 높이(487px)와 목록 높이(287px)를 고정하고 목록 안을 스크롤한다
// 카드(GymCard, Gym details 32)는 Figma 에 펼친 선택 모습과 접힌 기본 모습이 모두 있어서 눌러 고를 수 있게 한다
// 선택하기는 고른 센터를 쓰는 화면에 넘기고(onSelect), 닫는 것도 쓰는 화면이 정한다. 취소하기는 시트 안에서 고른 센터를 버리고 닫는다 (둘 다 Figma CLOSE)
//   문의 화면은 문의 받을 센터만 고르고 바로 닫는다. 회원의 지금 센터는 바꾸지 않아 API 를 부르지 않는다 (정해야할것 14-A)
//   마이는 지금 센터를 바꾸는 요청(POST /api/center-users)이 끝난 뒤 닫는다. 요청 중(isSelectPending)에는 두 버튼과 [다른 헬스장 찾기] 를 잠그고 딤, 끌어내리기, 기기 뒤로가기로도 닫지 않는다
// 목록은 회원과 이어진 명부 행이 있는 센터(GET /api/inquiries/centers, useInquiryCentersQuery)이고 지금 센터부터 나온다 (14). 쓰는 화면이 받아 넘긴다
//   받는 중에는 카드 자리를 그리고, 받지 못했거나(알림은 axiosInstance 가 띄운다) 비었으면 목록 칸에 안내 한 줄을 둔다. 세 경우 모두 선택하기를 잠근다
//   비는 경우: 대표가 지금 센터의 명부 행을 지웠고 이어진 다른 센터가 없는 회원 (지운 명부 행은 목록에서 빠진다, 정해야할것 연동-35)
// 마이는 목록에 없는 헬스장(처음 가는 헬스장)으로 바꿀 수 있게 제목 줄 오른쪽에 [다른 헬스장 찾기] 를 둔다 (findOtherHref). 문의 화면의 [내역] 과 같은 빨간 글자 버튼이다
// 펼친 카드의 주소, 영업시간은 address, today_hour, hours 로 그린다. 거리는 쓰는 화면이 위치 권한을 이미 받은 사람의 기기 위치를 목록 API 에 넣었을 때만 나온다 (useGrantedDeviceLocation)
// PT스튜디오 25 카드의 코드 D5520 은 회원 API 가 센터 가입 코드를 내려주지 않아 그리지 않는다 (00 정해야 할 것 4)

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// Figma Button (Kind=Secondary, Primary, Size=Large). 누르거나 키보드로 초점이 오면 Figma Focus 상태(테두리 brand primary 40%)가 된다
const buttonClassName = 'flex h-[52px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] border text-center whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] disabled:cursor-default';

const selectButtonClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

// 목록 칸. Figma 도 높이(287px)를 고정하고 안을 스크롤한다
// PC 브라우저에서는 세로 스크롤바가 헬스장 카드 테두리에 붙어보여서, 마우스를 쓰는 기기(pointer: fine)에서만 스크롤바를 숨긴다 (사용자 지시 12-01). 휠, 터치패드로는 그대로 스크롤되고 휴대폰의 스크롤 표시는 그대로다
const listClassName = 'flex h-[287px] flex-col gap-[var(--prot-shared-itemspacing-9-100000381469727,9.1px)] overflow-x-clip overflow-y-auto overscroll-contain pointer-fine:scrollbar-hidden';

// 목록 대신 안내 한 줄을 둘 때도 목록 칸 높이를 지켜 아래 버튼 줄 자리가 같다
const listNoticeClassName = 'flex h-[287px] items-center justify-center text-center';

// 목록을 받는 동안 그리는 카드 수. 목록 칸(287px)을 채우는 만큼이다 (첫 카드는 펼친 모습)
const skeletonCardCount = 3;

// 목록 칸 안. centers, isCentersError: 시트와 같다, draftCenterId: 시트 안에서 고른 센터, onSelectCenter: 카드를 눌렀을 때
function GymChangeList({centers, isCentersError, draftCenterId, onSelectCenter}) {
    if (centers === undefined) {
        if (isCentersError) return <EmptyNotice className={listNoticeClassName}>헬스장 목록을 불러오지 못했어요</EmptyNotice>;

        return (
            <ul aria-busy="true" className={listClassName}>
                {Array.from({length: skeletonCardCount}, (_, index) => (
                    <GymCardSkeleton key={index} isSelected={index === 0} variant="change"/>
                ))}
            </ul>
        );
    }

    if (centers.length === 0) return <EmptyNotice className={listNoticeClassName}>최근 이용한 헬스장이 없어요</EmptyNotice>;

    return (
        <ul className={listClassName}>
            {centers.map(center => (
                <GymCard key={center.id} gym={toGymCardItem(center)} isSelected={center.id === draftCenterId} onSelect={() => onSelectCenter(center.id)} variant="change"/>
            ))}
        </ul>
    );
}

// isOpen: 열림 여부, onClose: 닫기 (취소하기, 딤, 끌어내리기, 기기 뒤로가기가 부른다)
// centers: 회원과 이어진 센터 목록 (CenterResource). 아직 받지 못했으면 undefined 다
// isCentersError: 목록을 받지 못했는지 (마이. 문의 화면은 목록을 받은 뒤에만 시트를 그려서 주지 않는다)
// selectedCenterId: 열 때 골라둘 센터 id (문의 화면에서 고른 센터, 마이는 지금 센터), onSelect: 선택하기로 고른 센터 id 를 넘긴다
// isSelectPending: 선택하기 요청 중인지 (마이), findOtherHref: [다른 헬스장 찾기] 가 갈 화면 (마이. 주지 않으면 그리지 않는다)
export default function GymChangeSheet({isOpen, onClose, centers, isCentersError = false, selectedCenterId, onSelect, isSelectPending = false, findOtherHref}) {
    // 시트 안에서 지금 고른 센터. 선택하기를 누르기 전까지 쓰는 화면의 센터는 그대로다
    const [draftCenterId, setDraftCenterId] = useState(selectedCenterId);
    // 한 번이라도 열었는지. 닫힌 시트도 그려두기(BottomSheet) 때문에, 열기 전에 목록을 그리면 펼친 카드의 카카오 지도를 화면에 들어올 때마다 불러온다
    // 그래서 처음 열 때부터 목록을 그리고, 한 번 연 뒤에는 닫히는 동안에도 목록을 둔다
    const [hasOpened, setHasOpened] = useState(false);
    const titleId = useId();
    const hasCenters = centers !== undefined && centers.length > 0;
    const isSelectDisabled = !hasCenters || isSelectPending;

    // 요청 중에 다른 화면으로 가면 요청이 끝난 뒤 그 화면에 있는 동안 지금 센터가 바뀐다. 그래서 [다른 헬스장 찾기] 도 잠근다
    const blockFindOtherWhileSelecting = (event) => {
        if (isSelectPending) event.preventDefault();
    };

    // 열 때마다 쓰는 화면에서 고른 센터부터 고른 상태로 보여준다
    useEffect(() => {
        if (!isOpen) return;

        setDraftCenterId(selectedCenterId);
        setHasOpened(true);
    }, [isOpen, selectedCenterId]);

    // 딤, 끌어내리기, 기기 뒤로가기. 선택하기 요청 중에는 닫지 않는다
    const closeUnlessSelecting = () => {
        if (!isSelectPending) onClose();
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={closeUnlessSelecting}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="h-[calc(487px+env(safe-area-inset-bottom))] overflow-clip rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] shadow-[0px_-8px_30px_0px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            {/* 손잡이 */}
            <span className="absolute top-[10.21px] left-1/2 h-[4px] w-[38px] -translate-x-1/2 rounded-[var(--prot-shared-cornerradius-4,4px)] bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-text-primary)]"/>

            <div className="flex items-center justify-between gap-[12px] px-[20px] pt-[43.21px]">
                <h2 id={titleId} className={`font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>최근 이용 헬스장</h2>
                {findOtherHref && (
                    <Link href={findOtherHref} onClick={blockFindOtherWhileSelecting} aria-disabled={isSelectPending || undefined} tabIndex={isSelectPending ? -1 : undefined} className={`relative font-bold touch-target whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${isSelectPending ? 'cursor-default opacity-40' : ''}`}>다른 헬스장 찾기</Link>
                )}
            </div>

            <div className="mx-[20px] mt-[9.79px]">
                {hasOpened && <GymChangeList centers={centers} isCentersError={isCentersError} draftCenterId={draftCenterId} onSelectCenter={setDraftCenterId}/>}
            </div>

            {/* Figma shadow. 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다 */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(114.67px+env(safe-area-inset-bottom))] bg-linear-to-t from-[#f6f6f6] from-60% to-[rgba(246,246,246,0)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]"/>

            <div className="absolute inset-x-[20px] bottom-[calc(24px+env(safe-area-inset-bottom))] grid grid-cols-[132.35fr_209.65fr] gap-[8.01px]">
                <button type="button" onClick={onClose} disabled={isSelectPending} className={`${buttonClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[9px] font-semibold ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:focus-visible:border-[rgba(245,67,54,0.4)]`}>취소하기</button>
                <button type="button" onClick={() => onSelect(draftCenterId)} disabled={isSelectDisabled} className={`${buttonClassName} ${isSelectDisabled ? `border-transparent ${disabledPrimaryButtonClassName}` : selectButtonClassName}`}>선택하기</button>
            </div>
        </BottomSheet>
    );
}
