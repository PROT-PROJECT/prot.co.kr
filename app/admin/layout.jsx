import "@/public/css/tailwind.css";
import "@/public/css/prot-tokens.css";
import QueryProvider from "@/components/QueryProvider";
import DialogHost from "@/components/app/DialogHost";

const ADMIN_WEB_NAME = 'PROT 관리자';
export const metadata = {
    title: {absolute: ADMIN_WEB_NAME, template: `%s - ${ADMIN_WEB_NAME}`},
    description: ADMIN_WEB_NAME,
    openGraph: {
        title: ADMIN_WEB_NAME,
        description: ADMIN_WEB_NAME,
    },
};

export const viewport = {
    colorScheme: 'light dark',
};

export default function AdminLayout({children}) {
    return (
        <QueryProvider staleTime={0}>
            <div className="min-h-screen bg-[var(--prot-color-supporting-fcfcfc)] font-['Pretendard',sans-serif] break-keep wrap-anywhere text-[color:var(--prot-color-text-primary)] [--app-max-width:390px] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)]">
                {children}
                <DialogHost/>
            </div>
        </QueryProvider>
    );
}
