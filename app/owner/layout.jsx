import "@/public/css/tailwind.css";
import "@/public/css/prot-tokens.css";
import QueryProvider from "@/components/QueryProvider";
import DialogHost from "@/components/app/DialogHost";
import OwnerModalLayer from "@/components/owner/OwnerModalLayer";

export const viewport = {
    colorScheme: 'light dark',
};

const OWNER_WEB_NAME = 'PROT Admin';
export const metadata = {
    title: {absolute: OWNER_WEB_NAME, template: `%s - ${OWNER_WEB_NAME}`},
};

export default function OwnerLayout({children}) {
    return (
        <QueryProvider staleTime={0}>
            <div className="min-h-screen bg-[var(--prot-color-supporting-fcfcfc)] font-['Pretendard',sans-serif] break-keep wrap-anywhere text-[color:var(--prot-color-text-primary)] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)]">
                {children}
                <OwnerModalLayer/>
                <div className="[--app-max-width:390px]">
                    <DialogHost/>
                </div>
            </div>
        </QueryProvider>
    );
}
