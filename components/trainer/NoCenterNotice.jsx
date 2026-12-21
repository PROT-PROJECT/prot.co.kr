import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";

export default function NoCenterNotice({className = '', isCentered = false}) {
    return <EmptyNoticeWithLink notice="근무 중인 헬스장이 없어요" href={TRAINER_GYM_ADD_PATH} linkLabel="헬스장 추가하기" className={className} isCentered={isCentered}/>;
}
