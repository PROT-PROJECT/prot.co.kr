'use client';

import {usePathname} from "next/navigation";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {findAdminMenuItem} from "@/components/admin/adminRoles";
import {isPathUnder} from "@/lib/util/utils";

// 제목 줄을 화면이 직접 그리는 곳. 나머지 목록 화면은 메뉴 이름을 제목으로 보여준다
const selfTitledPaths = ['/admin/dashboard', '/admin/contracts', '/admin/inquiries', '/admin/conversations', '/admin/access-requests', '/admin/hq-notices', '/admin/center-app-stats', '/admin/support', '/admin/terms'];

export default function AdminPageTitle() {
    const pathname = usePathname();
    const item = findAdminMenuItem(pathname);

    if (!item || selfTitledPaths.some(path => isPathUnder(pathname, path))) return null;

    return <AdminPageHeader title={item.label}/>;
}
