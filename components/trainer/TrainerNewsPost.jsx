'use client';

import ViewCounter from "@/components/ViewCounter";
import {NewsPostLayout} from "@/components/app/NewsPostDetail";
import NewsNoticePost from "@/components/app/NewsNoticePost";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import {noticeSources} from "@/lib/api/noticeSources";

// 트레이너앱 게시글 (13 화면별 API 75). 회원앱 게시글과 같은 NewsNoticePost 를 트레이너 소식 API(GET /api/trainer/notices/{notice})로 그린다
// 소식 API 는 지금 센터가 없으면 거절해서 근무 중인 헬스장이 없으면 부르지 않고 안내를 그린다. 지금 센터를 서버 값으로 맞추는 동안에는 부르지 않고 글 자리를 그린다
// 조회수(POST /api/trainer/notices/{notice}/view, ViewCounter)도 같은 이유로 지금 센터를 확인한 뒤에 한 번 올린다. 실패해도 알림을 띄우지 않는다
// noticeId: 주소의 게시글 id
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
