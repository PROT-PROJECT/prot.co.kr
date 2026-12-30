'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";

// 97 · 예외·복구 흐름 섹션의 모달. 예약 시간 충돌(회원앱 12:20941, 트레이너앱 31:21158), 세션 만료(회원앱 12:20947, 다크 31:26370, 트레이너앱 31:21164)
// 두 앱 시안이 문구, 모양이 같아 같은 부품을 쓴다. 띄우는 연결이 없어서 그 상태가 생기는 곳(예약 신청과 변경의 마감 거절, API 401)이 띄운다
// Figma 판은 380px 이지만 다른 가운데 모달처럼 화면 양옆 24px 을 두고(CenterModal) 폭을 채운다
// 회원앱 판은 높이 300px 고정이라 버튼 아래가 비어 있고 트레이너앱 판은 내용 높이(186px)라, 내용 높이로 맞춘다
// 딤은 시안에 없어서 다른 가운데 모달과 같이 검정 65% 로 둔다. Figma 판에는 그림자가 없다

const panelClassName = 'flex flex-col gap-[16px] rounded-[var(--prot-shared-cornerradius-24,24px)] bg-[var(--prot-color-text-inverse)] p-[24px] dark:bg-[var(--prot-dark-background-main)]';

const titleClassName = 'text-center font-bold break-keep text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const descriptionClassName = 'text-center font-normal break-keep whitespace-pre-line text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// Figma Button (Label/SemiBold, 모서리 14px). 다른 모달의 알약 버튼과 모서리가 다르다
const buttonClassName = 'flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

// 제목, 안내, 버튼 하나. 예외 모달과 공용 알림(DialogHost 의 showAlert, 브라우저 alert 대신)이 같이 쓴다
// description: 제목 아래 안내 (한 줄 알림은 없이 제목만 준다), closeOnDimClick: 딤을 누르면 닫는지, buttonLabel, onConfirm: 버튼 문구와 눌렀을 때
export function NoticeModal({isOpen, onClose, closeOnDimClick = true, title, description = null, buttonLabel = '확인', onConfirm = onClose}) {
    const titleId = useId();

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick={closeOnDimClick} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={panelClassName}>
            <div className="flex flex-col gap-[8px]">
                <h2 id={titleId} className={titleClassName}>{title}</h2>
                {description !== null && <p className={descriptionClassName}>{description}</p>}
            </div>
            <button type="button" onClick={onConfirm} className={buttonClassName}>{buttonLabel}</button>
        </CenterModal>
    );
}

// 예약 시간 충돌. 고른 시간이 그 사이 마감돼 서버가 거절했을 때 띄운다 (PT_BOOKING_NOT_FREE_TIME_MESSAGE). [다른 시간 선택] 은 닫고 다시 받은 시간 칸에서 고르게 한다
export function BookingTimeConflictModal({isOpen, onClose}) {
    return (
        <NoticeModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            title="선택한 시간에 예약할 수 없어요"
            description={<>다른 회원이 먼저 예약했거나 일정이 변경됐어요.<br/>다른 시간을 선택해 주세요.</>}
            buttonLabel="다른 시간 선택"
            onConfirm={onClose}
        />
    );
}

// 세션 만료. 로그인 정보가 지워진 뒤라 닫지 않고 [로그인] 으로만 나간다. 기기 뒤로가기도 [로그인] 과 같다 (CenterModal onClose)
// onLogin: [로그인] 을 눌렀을 때
export function SessionExpiredModal({isOpen, onLogin}) {
    return (
        <NoticeModal
            isOpen={isOpen}
            onClose={onLogin}
            closeOnDimClick={false}
            title="다시 로그인해 주세요"
            description={<>안전한 이용을 위해 로그인이 만료됐어요.<br/>다시 로그인하면 서비스를 계속 이용할 수 있어요.</>}
            buttonLabel="로그인"
            onConfirm={onLogin}
        />
    );
}
