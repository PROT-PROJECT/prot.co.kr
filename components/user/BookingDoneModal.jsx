'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {DoneCheckBadge, InitialInfoCard, modalButtonClassName, modalPrimaryButtonClassName, StateModalHeading, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import useExitFlow from "@/hooks/useExitFlow";

// 회원앱 예약 신청 접수 모달. Figma 수정본 예약 신청 접수 · 승인 대기(1:8054), 다크(31:25086) 342x357 기준 (수정본 모달 틀, DoneModalParts)
// 수정본은 제목이 '예약 신청을 보냈어요' 이고 설명이 트레이너 승인을 기다린다는 두 줄이다. 예전 예약 일시 줄은 없어졌다
// Figma 프로토타입: 예약 신청 최종 확인(1:8029) 바텀시트의 예약 신청 버튼이 시트 위 가운데에 띄운다(CENTER, DISSOLVE 0.3초 EASE_OUT)
// 딤은 검정 45% 이고 눌러도 닫히지 않는다(NONE). 확인은 홈_회원(1:5768, /home)으로 이동한다
// 확인은 예약으로 흐름이 끝나서 예약 화면 기록을 되감고 간다(useExitFlow). 뒤로가기로 예약 화면(이용권 선택, 일정)에 돌아오지 않는다
// [예약 내역](예전 [일정 보기])은 Figma 에 연결이 없어 방금 신청한 예약의 예약 상세(Figma 수정본 PT 예약 · 승인 대기 997:20072, /pt/requests/{id})로 간다. 확인처럼 예약 화면 기록을 남기지 않고 간다 (사용자 지시 12-01)
// 트레이너 카드는 06 트레이너 상세(이름, 경력 년차)로 예약(일정) 화면이 만들어 넘긴다 (07 화면별 API 31)

// isOpen: 열림 여부
// initial: 원 안 글자 (트레이너 이름의 성을 뺀 첫 글자), trainerName: 트레이너 (김민수 트레이너), careerLabel: 경력 (8년차. 경력을 적지 않은 트레이너는 빈 글자)
// trainerId: 예약 화면 주소의 트레이너 (/trainers/{id}/booking 아래가 예약 흐름이다)
// ptBookingId: 방금 신청한 예약 (예약 내역이 그 예약 상세로 간다. 열기 전에는 null)
export default function BookingDoneModal({isOpen, trainerId, initial, trainerName, careerLabel, ptBookingId, isTrial = false}) {
    const titleId = useId();
    const exitFlow = useExitFlow(`/trainers/${trainerId}/booking`);

    const leaveTo = (href) => (event) => {
        event.preventDefault();
        exitFlow(href);
    };

    const bookingHref = ptBookingId === null ? '/pt/requests' : `/pt/requests/${ptBookingId}`;

    return (
        // 기기 뒤로가기는 [확인] 과 같게 홈으로 간다 (딤은 Figma 대로 눌러도 닫히지 않는다)
        <CenterModal
            isOpen={isOpen}
            onClose={() => exitFlow('/home')}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={stateModalPanelClassName}
        >
            <DoneCheckBadge/>
            <StateModalHeading titleId={titleId} title={isTrial ? '무료 체험을 신청했어요' : '예약 신청을 보냈어요'}>
                {/* 트레이너 이름은 '김민수 트레이너' 라 조사는 늘 '가' 다. 이름은 API 값이라 공백 없이 길면 줄을 끊는다 */}
                <span className="wrap-anywhere">{`${trainerName}가 신청을 확인하고 있어요.`}</span>
                <br/>
                승인되면 예약이 확정돼요.
            </StateModalHeading>

            <InitialInfoCard initial={initial} title={trainerName} description={careerLabel}/>

            <div className={stateModalButtonRowClassName}>
                {/* 모달은 닫혀 있어도 그려 둔다. 신청하기 전(ptBookingId null)에는 신청내역을 가리켜 둔다 */}
                <Link href={bookingHref} onClick={leaveTo(bookingHref)} className={`${modalButtonClassName} ${secondaryButtonClassName}`}>예약 내역</Link>
                <Link href="/home" onClick={leaveTo('/home')} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>확인</Link>
            </div>
        </CenterModal>
    );
}
