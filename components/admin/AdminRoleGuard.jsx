'use client';

import {useEffect} from "react";
import {usePathname, useRouter} from "next/navigation";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {canOpenAdminPath, getAdminHomePath} from "@/components/admin/adminRoles";
import useAdminMe from "@/hooks/useAdminMe";

export default function AdminRoleGuard({children}) {
    const router = useRouter();
    const pathname = usePathname();
    const {data: admin, isError} = useAdminMe();
    const isAllowed = admin !== undefined && canOpenAdminPath(admin.role, pathname);

    useEffect(() => {
        if (admin !== undefined && !canOpenAdminPath(admin.role, pathname)) router.replace(getAdminHomePath(admin.role));
    }, [admin, pathname, router]);

    if (isError) {
        return <EmptyNotice className="py-[60px] text-center">관리자 정보를 불러오지 못했어요. 새로고침해주세요.</EmptyNotice>;
    }

    if (!isAllowed) {
        return (
            <div aria-busy="true">
                <Skeleton className="h-[812px] w-full rounded-[var(--prot-shared-cornerradius-18,18px)]"/>
            </div>
        );
    }

    return children;
}
