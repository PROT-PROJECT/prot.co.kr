'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {DoneCheckBadge, InitialInfoCard, modalButtonClassName, modalPrimaryButtonClassName, StateModalHeading, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {AvailabilityRepeat, FormatAvailabilityRepeat, FormatWeekday} from "@/enums/types";
import {formatMonthDay, formatMonthDayWeekday, getNameInitial} from "@/lib/util/utils";

// '매주 월요일 06:00–23:00 · 6월 30일까지'. 이번 주만은 그 하루라 날짜를 쓴다
const describeAvailability = (availability) => {
    const time = `${availability.start_time}–${availability.end_time}`;
    if (availability.repeat_type === AvailabilityRepeat.THIS_WEEK) return `${formatMonthDayWeekday(availability.started_on)} ${time}`;

    return `${FormatAvailabilityRepeat[availability.repeat_type]} ${FormatWeekday[availability.day]} ${time} · ${formatMonthDay(availability.ended_on)}까지`;
};

// 트레이너 가능시간 등록 완료 모달. Figma 수정본 등록 완료(12:20559, 98 · 공통 연결 화면), 다크(31:31931) 342x337 기준 (수정본 모달 틀, DoneModalParts)
// 회원앱 예약완료 모달(1:8054)과 같은 부품(완료 표시, PROT / Card Kind=Gym details 60, 버튼 줄)이라 DoneModalParts 를 같이 쓴다
// Figma 프로토타입: 가능시간 등록 시트의 등록 완료가 시트 위 가운데에 띄운다(CENTER, DISSOLVE 0.3초 EASE_OUT). 딤은 검정 45% 이고 눌러도 닫히지 않는다(NONE)
// 모달 안 버튼에는 Figma 연결이 없다. 전체 일정은 문구와 같은 전체일정(1:9603, /trainer/schedule/all)으로 가고, 확인은 모달과 시트를 닫는다
// 등록한 일시와 센터는 등록 응답(첫 날짜 started_on, 시작, 끝 시간, center 이름과 주소)으로 그린다 (설계 07 화면별 API 70)
// 센터 원 안 글자는 센터명 첫 글자다 (Figma 는 영문 이름의 S)

// isOpen: 열림 여부, onConfirm: 확인 (모달과 시트를 닫는다), availability: 등록한 가능시간 (처음 등록하기 전에는 null)
export default function AvailabilityDoneModal({isOpen, onConfirm, availability}) {
    const titleId = useId();

    return (
        // 기기 뒤로가기는 [확인] 과 같게 모달과 시트를 닫는다 (딤은 Figma 대로 눌러도 닫히지 않는다)
        <CenterModal
            isOpen={isOpen}
            onClose={onConfirm}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={stateModalPanelClassName}
        >
            <DoneCheckBadge/>
            <StateModalHeading titleId={titleId} title="예약 가능 시간을 등록했어요">
                {availability !== null && describeAvailability(availability)}
            </StateModalHeading>

            {availability !== null && <InitialInfoCard initial={getNameInitial(availability.center.name)} title={availability.center.name} description={availability.center.address}/>}

            <div className={stateModalButtonRowClassName}>
                <Link href="/trainer/schedule/all" className={`${modalButtonClassName} ${secondaryButtonClassName}`}>전체 일정</Link>
                <button type="button" onClick={onConfirm} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>확인</button>
            </div>
        </CenterModal>
    );
}
