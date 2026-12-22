import {Suspense} from "react";
import ConsultationBoard, {ConsultationPeriodFilter} from "@/components/owner/ConsultationBoard";
import {PeriodRangeFilterSkeleton} from "@/components/owner/PeriodRangeFilter";
import OwnerCurrentCenterName from "@/components/owner/OwnerCurrentCenterName";

export const metadata = {
    title: '회원 상담 신청 내역',
};

// 대표 웹 회원 상담 신청 내역. Figma 회원 상담 신청 내역01_리스트(1:730), 02_캘린더(1:1022), 다크(31:32995, 31:33287) 1440x960 기준
// 목록과 캘린더는 주소(?view=calendar)로 나뉘는 같은 화면이다. 상담 시간 설정 모달(1:15402)과 상담 신청 확인 패널(1:1443)도 이 화면에서 띄운다
// 왼쪽 메뉴와 머리줄은 (console) 레이아웃이 그린다. 좌표는 머리줄(64px) 아래 본문 기준이다
// Figma 본문 아래(y 1096.5)에 있는 카드 두 개(오늘의 트레이너별 일정, 방금 작성된 수업 일지)는 페이지 번호에서 230px 넘게 떨어져 있고 상담 신청과 맞지 않는 대시보드 카드라 넣지 않았다
// 제목 아래 센터 이름은 지금 센터 이름이다. 기간 버튼은 목록의 신청일 기간을 고르고 처음은 '전체 기간', '전체' 다 (Figma 날짜, 최근 30일 대신. 정해야할것 대표-4, 대표연동-8)

export default function Page() {
    return (
        // Figma 본문 영역 아래(페이지 번호 아래 32px)까지 문서 스크롤로 둔다
        <div className="pb-[32px]">
            <div className="flex items-start justify-between gap-[12px] pt-[22px] pr-[27.56px] pl-[28.11px]">
                <div className="min-w-0">
                    <h1 className="text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원 상담 신청 내역</h1>
                    {/* 센터 이름이 들어가는 문구라 길면 줄을 바꾼다 */}
                    <p className="mt-[1.56px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]"><OwnerCurrentCenterName separator=" "/>회원 앱에서 들어온 상담 신청 내역입니다.</p>
                </div>
                {/* 기간 버튼과 기간 목록 버튼. 주소(?period=, ?started_at=, ?ended_at=)를 읽는 부분만 따로 기다린다. 기다리는 동안 기간 목록 버튼 스켈레톤은 처음 값 '전체' 글자 폭이다 */}
                <Suspense fallback={<PeriodRangeFilterSkeleton className="mt-[8.84px] flex-none" periodLabelWidthClassName="w-[24px]"/>}>
                    <ConsultationPeriodFilter className="mt-[8.84px] flex-none"/>
                </Suspense>
            </div>

            {/* 보기, 탭, 검색어, 페이지, 기간 주소(?view=, ?tab=, ?word=, ?page=, ?period=, ?started_at=, ?ended_at=)를 읽는 부분만 따로 기다린다 */}
            <Suspense fallback={null}>
                <ConsultationBoard/>
            </Suspense>
        </div>
    );
}
