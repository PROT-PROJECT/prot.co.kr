import AdminPageTitle from "@/components/admin/AdminPageTitle";
import AdminRoleGuard from "@/components/admin/AdminRoleGuard";
import AdminSideNav from "@/components/admin/AdminSideNav";
import AdminTopBar from "@/components/admin/AdminTopBar";

// 관리자 웹에서 왼쪽 메뉴와 머리줄이 있는 화면들의 틀 (로그인은 이 틀 밖). 대표 웹 틀(app/owner/(console)/layout.jsx)과 같이 메뉴와 머리줄을 sticky 로 고정하고 본문은 문서 스크롤이다
// 본문 최소 폭은 1024 화면의 본문 폭(784)이다. 그보다 좁은 태블릿에서는 표가 잘리지 않게 가로로 스크롤한다
export default function AdminConsoleLayout({children}) {
    return (
        <div className="flex min-h-screen dark:bg-[var(--prot-dark-background-secondary)]">
            <AdminSideNav/>
            <div className="flex min-w-[784px] flex-1 flex-col">
                <AdminTopBar/>
                <main className="min-w-0 flex-1 px-[28px] pt-[22px] pb-[24px]">
                    <AdminRoleGuard>
                        <AdminPageTitle/>
                        {children}
                    </AdminRoleGuard>
                </main>
            </div>
        </div>
    );
}
