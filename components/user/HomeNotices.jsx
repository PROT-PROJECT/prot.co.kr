import NoticePreviewRows from "@/components/app/NoticeRows";
import {NoticeType} from "@/enums/types";

export const homeNoticeParams = {type: NoticeType.NOTICE, per_page: 2};

export default function HomeNotices({serverNotices = null}) {
    return <NoticePreviewRows params={homeNoticeParams} listClassName="mt-[8px]" emptyText="아직 공지사항이 없어요" isLinked serverQuery={serverNotices}/>;
}
