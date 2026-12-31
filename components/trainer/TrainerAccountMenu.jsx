import Link from "next/link";
import LogoutMenuButton from "@/components/app/LogoutMenuButton";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";
import TrainerMypageProfileCard from "@/components/trainer/TrainerMypageProfileCard";
import TrainerReportHistoryLink from "@/components/trainer/TrainerReportHistoryLink";
import TrainerWithdrawButton from "@/components/trainer/TrainerWithdrawButton";

const titleClassName = 'mt-[26px] mb-[10px] ml-[8px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function TrainerAccountMenu() {
    return (
        <>
            <TrainerMypageProfileCard/>

            <h2 className={titleClassName}>메시지</h2>
            <Link href="/trainer/mypage/blocks" className={menuRowClassName}>
                <MenuRowContent label="차단 목록"/>
            </Link>
            <TrainerReportHistoryLink/>

            <h2 className={titleClassName}>계정</h2>
            <div className="flex flex-col gap-[8px]">
                <Link href="/trainer/mypage/consents" className={menuRowClassName}>
                    <MenuRowContent label="내 약관·동의 관리"/>
                </Link>
                <LogoutMenuButton guard="trainer"/>
                <TrainerWithdrawButton/>
            </div>
        </>
    );
}
