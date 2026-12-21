'use client';

import NewsNoticeBoard from "@/components/app/NewsNoticeBoard";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

export default function TrainerNewsBoard() {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();

    if (isChecked && !hasCenter) return <NoCenterNotice className="mt-[24px] px-[20px]"/>;

    return <NewsNoticeBoard variant="trainer" enabled={canLoadCenterData}/>;
}
