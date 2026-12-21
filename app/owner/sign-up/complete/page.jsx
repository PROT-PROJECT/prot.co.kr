import AuthShell from "@/components/owner/AuthShell";
import SignUpHero from "@/components/owner/SignUpHero";
import SignUpSteps from "@/components/owner/SignUpSteps";
import SignUpCompleteSummary from "@/components/owner/SignUpCompleteSummary";
import SignUpShareButton from "@/components/owner/SignUpShareButton";
import SignUpStartLink from "@/components/owner/SignUpStartLink";

export default function Page() {
    return (
        <AuthShell
            hero={<SignUpHero/>}
            heroClassName="pt-[25.53px]"
            formAreaClassName="py-[24px] pl-[40px]"
            formClassName="max-w-[480px]"
        >
            <SignUpSteps currentStep={3}/>
            <SignUpCompleteSummary/>

            <div className="mt-[27.77px] grid grid-cols-[233.67fr_236.33fr] gap-[10px]">
                <SignUpShareButton/>
                <SignUpStartLink/>
            </div>
        </AuthShell>
    );
}
