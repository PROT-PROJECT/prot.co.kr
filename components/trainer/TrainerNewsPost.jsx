'use client';

import ViewCounter from "@/components/ViewCounter";
import {NewsPostLayout} from "@/components/app/NewsPostDetail";
import NewsNoticePost from "@/components/app/NewsNoticePost";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import {noticeSources} from "@/lib/api/noticeSources";

export default function TrainerNewsPost({noticeId}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();

    if (isChecked && !hasCenter) {
        return (
            <NewsPostLayout fallbackHref={noticeSources.trainer.newsHref}>
                <NoCenterNotice className="mt-[24px]"/>
            </NewsPostLayout>
        );
    }

    return (
        <>
            <NewsNoticePost noticeId={noticeId} variant="trainer" enabled={canLoadCenterData}/>
            {canLoadCenterData && <ViewCounter type="trainerNotices" id={noticeId}/>}
        </>
    );
}
