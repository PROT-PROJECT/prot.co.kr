'use client';

import Link from "next/link";
import {usePathname} from "next/navigation";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import AdminNavIcon from "@/components/admin/AdminNavIcon";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {canOpenAdminPath} from "@/components/admin/adminRoles";
import {cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import useAdminMe from "@/hooks/useAdminMe";

// 역할이 열 수 없는 화면 (Figma 본사 / 접근 권한 변경). 시안의 '현재 담당하는 센터의 문의만' 은 서버에 센터별 담당이 없어 사실대로 바꿨다
function AdminForbidden({role}) {
    const canSeeInquiries = canOpenAdminPath(role, '/admin/inquiries');

    return (
        <>
            <AdminPageHeader title="계정 권한" description="소속이나 담당 업무가 바뀌면 기존에 보던 정보는 닫힙니다."/>
            <section className={`flex min-h-[664px] flex-col items-center justify-center p-[24px] pb-[84px] text-center ${cardClassName}`}>
                <span className="flex size-[64px] items-center justify-center rounded-[16px] bg-[var(--prot-color-surface-brand-subtle)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]">
                    <AdminNavIcon name="lock" className="size-[36px]"/>
                </span>
                <h2 className={`mt-[39px] text-[24px] leading-[32px] font-bold ${primaryTextClassName}`}>담당 업무가 변경됐어요</h2>
                <p className={`mt-[33px] text-[length:var(--prot-body-fontsize)] leading-[24px] ${secondaryTextClassName}`}>이전에 열어 둔 회원 정보를 닫았어요.<br/>지금 담당 업무로는 이 화면을 볼 수 없어요.</p>
                <Link
                    href={canSeeInquiries ? '/admin/inquiries' : '/admin/dashboard'}
                    className="mt-[52px] flex h-[46px] w-[228px] items-center justify-center rounded-[12px] bg-[var(--prot-color-brand-primary)] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-bold text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]"
                >
                    {canSeeInquiries ? '배정된 문의 보기' : '대시보드 보기'}
                </Link>
            </section>
        </>
    );
}

export default function AdminRoleGuard({children}) {
    const pathname = usePathname();
    const {data: admin, isError} = useAdminMe();

    if (isError) {
        return <EmptyNotice className="py-[60px] text-center">관리자 정보를 불러오지 못했어요. 새로고침해주세요.</EmptyNotice>;
    }

    if (admin === undefined) {
        return (
            <div aria-busy="true">
                <Skeleton className="h-[812px] w-full rounded-[var(--prot-shared-cornerradius-18,18px)]"/>
            </div>
        );
    }

    return canOpenAdminPath(admin.role, pathname) ? children : <AdminForbidden role={admin.role}/>;
}
