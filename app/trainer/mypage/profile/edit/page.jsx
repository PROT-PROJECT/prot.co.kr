import BackButton from "@/components/app/BackButton";
import ProfileEditForm from "@/components/trainer/ProfileEditForm";
import {primaryTextClassName} from "@/components/trainer/trainerClassNames";

const headerBackgroundClassName = 'bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-secondary)]';

export default function Page() {
    return (
        <div className="min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] pb-[96.01px] dark:bg-[var(--prot-dark-background-secondary)]">
            <header className={`sticky top-0 z-10 -mt-[env(safe-area-inset-top)] grid h-[calc(52px+env(safe-area-inset-top))] grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[env(safe-area-inset-top)] ${headerBackgroundClassName}`}>
                <BackButton fallbackHref="/trainer/mypage" className="mt-[15px]"/>
                <h1 className={`mt-[12.146px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>프로필 편집</h1>
            </header>

            <ProfileEditForm/>
        </div>
    );
}
