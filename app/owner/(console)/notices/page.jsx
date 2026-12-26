import Link from "next/link";
import {Suspense} from "react";
import ThemeImg from "@/components/ThemeImg";
import HqNoticeList from "@/components/owner/HqNoticeList";
import NoticeBoard from "@/components/owner/NoticeBoard";
import NoticeMetricCards from "@/components/owner/NoticeMetricCards";
import OwnerCurrentCenterName from "@/components/owner/OwnerCurrentCenterName";

export const metadata = {
    title: '공지/이벤트',
};

// 대표 웹 공지/이벤트 목록. Figma 공지 이벤트01(1:13819), 다크(31:36597) 1440x960 기준
// 왼쪽 메뉴와 머리줄은 (console) 레이아웃이 그린다. 좌표는 머리줄(64px) 아래 본문 기준이다
// 숫자 카드는 회원 관리와 같은 PROT / Card (Kind=Metric) 라 대표 웹 숫자 카드(OwnerMetricCard)를 쓴다
//   이 화면 Figma 카드는 1.433배로 그려져 있어(모서리 25.794px, 테두리 1.433px, 높이 97.69px) 회원 관리 카드(18px, 1px, 97.33px)와 조금 다르다
// 글쓰기 → 게시글 작성(1:14114). Figma NAVIGATE (DISSOLVE 전환은 화면 이동이라 넣지 않는다)
// 제목 아래 센터 이름은 지금 센터 이름이다. 숫자 카드와 목록은 API 로 받는다 (NoticeMetricCards, NoticeBoard. 13 화면별 API 116)

export default function Page() {
    return (
        // Figma 목록 카드는 화면 아래 25.69px 위에서 끝난다
        <div className="px-[28px] pt-[22.1px] pb-[25.69px]">
            <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">공지/이벤트</h1>
            {/* 센터 이름이 들어가는 문구라 길면 줄을 바꾼다 */}
            <p className="mt-[1.56px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]"><OwnerCurrentCenterName separator=" "/>회원 앱에 노출되는 공지사항과 이벤트를 관리하세요</p>

            <HqNoticeList/>

            <NoticeMetricCards/>

            {/* 글쓰기 (PROT / Controls Kind=Write). 바뀌지 않는 문구라 Figma 폭(88.687px)에 가운데 정렬로 둔다. 글자는 수정본 대로 Label small SemiBold(12px)다. 다크 시안은 그림자가 없고 + 아이콘이 회색이다 */}
            <div className="mt-[35.43px] flex justify-end">
                <Link
                    href="/owner/notices/new"
                    className="flex h-[37.988px] w-[88.687px] items-center justify-center gap-[6.009px] rounded-[14.33px] bg-[var(--prot-color-brand-primary)] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_5.732px_8.598px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none"
                >
                    <ThemeImg className="size-[15.992px] flex-none" src="/images/owner-notices/icon_write.svg" darkSrc="/images/owner-notices/icon_write_dark.svg" width={16} height={16} alt=""/>
                    글쓰기
                </Link>
            </div>

            {/* 분류 탭, 제목 검색, 페이지 주소(?tab=, ?word=, ?page=)를 읽는 부분만 따로 기다린다 */}
            <Suspense fallback={null}>
                <NoticeBoard className="mt-[16.01px]"/>
            </Suspense>
        </div>
    );
}
