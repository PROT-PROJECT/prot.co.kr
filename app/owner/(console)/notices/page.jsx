import Link from "next/link";
import {Suspense} from "react";
import ThemeImg from "@/components/ThemeImg";
import NoticeBoard from "@/components/owner/NoticeBoard";
import NoticeMetricCards from "@/components/owner/NoticeMetricCards";
import OwnerCurrentCenterName from "@/components/owner/OwnerCurrentCenterName";

export const metadata = {
    title: '공지/이벤트',
};

export default function Page() {
    return (
        <div className="px-[28px] pt-[22.1px] pb-[25.69px]">
            <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">공지/이벤트</h1>
            <p className="mt-[1.56px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]"><OwnerCurrentCenterName separator=" "/>회원 앱에 노출되는 공지사항과 이벤트를 관리하세요</p>

            <NoticeMetricCards/>

            <div className="mt-[35.43px] flex justify-end">
                <Link
                    href="/owner/notices/new"
                    className="flex h-[37.988px] w-[88.687px] items-center justify-center gap-[6.009px] rounded-[14.33px] bg-[var(--prot-color-brand-primary)] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_5.732px_8.598px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none"
                >
                    <ThemeImg className="size-[15.992px] flex-none" src="/images/owner-notices/icon_write.svg" darkSrc="/images/owner-notices/icon_write_dark.svg" width={16} height={16} alt=""/>
                    글쓰기
                </Link>
            </div>

            <Suspense fallback={null}>
                <NoticeBoard className="mt-[16.01px]"/>
            </Suspense>
        </div>
    );
}
