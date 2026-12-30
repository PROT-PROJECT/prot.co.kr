'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {DoneCheckBadge, InitialInfoCard, modalButtonClassName, modalPrimaryButtonClassName, StateModalHeading, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {FormatInquiryType} from "@/enums/types";
import {getNameInitial} from "@/lib/util/utils";

// 회원앱 문의 완료 모달. Figma 수정본 문의 완료(1:5612), 다크(31:26204) 342x337 기준 (수정본 모달 틀, DoneModalParts)
// Figma 프로토타입: 문의/건의(1:5379) 의 접수하기 버튼이 가운데에 띄운다(CENTER, DISSOLVE 0.3초 EASE_OUT)
// 딤은 검정 45% 다. 내역 보기는 문의내역(1:5440)으로 이동하고, 확인은 닫는다(CLOSE)
// Figma 는 딤을 눌러도 닫히지 않지만(NONE), 닫아도 잃는 것이 없어서 모바일 앱처럼 딤을 누르면 확인과 같이 닫는다 (퍼블리싱 결정)
// 내역 보기는 접수로 흐름이 끝나서 기록을 바꿔(replace) 뒤로가기로 입력한 문의 화면에 돌아오지 않는다
// 센터 카드는 접수 응답(POST /api/inquiries)의 center(name, address)로 그린다. 원 안 글자(Figma "S")는 영문 이름 컬럼이 없어 센터 이름 첫 글자다 (상담 헬스장 카드와 같다, 14 프론트 연동 때 바꿀 것)

// isOpen: 열림 여부, onClose: 닫기 (확인 버튼이 부른다)
// center: 문의를 받은 센터 (접수 응답의 center). 처음 접수하기 전에는 null 이라 닫힌 모달에 카드를 그리지 않는다
export default function InquiryDoneModal({isOpen, onClose, center, type}) {
    const titleId = useId();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={stateModalPanelClassName}
        >
            <DoneCheckBadge/>
            <StateModalHeading titleId={titleId} title={`${FormatInquiryType[type] ?? ''} 문의를 접수했어요`}>1~2 영업일 이내로 답변해드릴게요!</StateModalHeading>

            {/* 문의를 받은 센터 */}
            {center !== null && <InitialInfoCard initial={getNameInitial(center.name)} title={center.name} description={center.address}/>}

            <div className={stateModalButtonRowClassName}>
                <Link href="/mypage/inquiry/history" replace className={`${modalButtonClassName} ${secondaryButtonClassName}`}>내역 보기</Link>
                <button type="button" onClick={onClose} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>확인</button>
            </div>
        </CenterModal>
    );
}
