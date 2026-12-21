import AdminRoleGuard from "@/components/admin/AdminRoleGuard";
import AdminSideNav from "@/components/admin/AdminSideNav";
import AdminTopBar from "@/components/admin/AdminTopBar";

export default function AdminConsoleLayout({children}) {
    return (
        <div className="flex min-h-screen">
            <AdminSideNav/>
            <div className="flex min-w-0 flex-1 flex-col">
                <AdminTopBar/>
                <main className="min-w-0 flex-1 px-[28px] pt-[30.17px] pb-[24px]">
                    <AdminRoleGuard>{children}</AdminRoleGuard>
                </main>
            </div>
        </div>
    );
}
