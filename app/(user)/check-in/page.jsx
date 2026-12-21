import CheckInBoard from "@/components/user/CheckInBoard";
import {growthScreenClassName} from "@/components/user/GrowthScreenParts";
import {RewardScreenHeader} from "@/components/user/RewardScreenParts";
import {CHECK_IN_CODE_PARAM} from "@/lib/util/constants";

export default async function Page(props) {
    const searchParams = await props.searchParams;
    return (
        <div className={growthScreenClassName}>
            <RewardScreenHeader title="체크인" fallbackHref="/home"/>

            <CheckInBoard month={searchParams.month} tab={searchParams.tab} checkInCode={searchParams[CHECK_IN_CODE_PARAM]}/>
        </div>
    );
}
