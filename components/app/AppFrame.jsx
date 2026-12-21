import TabTransitionFinisher from "@/components/app/TabTransitionFinisher";

export default function AppFrame({children}) {
    return (
        <div className="mx-auto min-h-screen max-w-[var(--app-max-width)] select-none app-press-feedback app-root-scrollbar-hidden bg-[var(--prot-color-supporting-fcfcfc)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] font-['Pretendard',sans-serif] break-keep wrap-anywhere text-[color:var(--prot-color-text-primary)] [--app-max-width:480px] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)] [&_input]:select-text [&_textarea]:select-text">
            {children}
            <TabTransitionFinisher/>
        </div>
    );
}
