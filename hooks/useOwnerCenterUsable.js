import {useState} from "react";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";

/*
 * 대표 웹의 지금 센터를 이용할 수 있는지 (지금 센터 정보 useOwnerCenterQuery 의 is_usable)
 * 이용할 수 있는 센터에만 두는 메뉴(왼쪽 메뉴, 머리줄 검색칸과 설정 버튼, 설정 탭)를 그릴지와 화면을 열고 처음 받는 동안 본문을 가릴지(OwnerUsageGuard) 정한다
 *   이용할 수 없는 센터는 요금 결제 화면만 연다 (OwnerUsageGuard)
 * 돌려주는 값: true 이용할 수 있다, false 이용할 수 없다, null 아직 모른다 (화면을 열고 처음 받는 중)
 *   받지 못했으면 true 로 본다. 메뉴를 그려 다른 화면으로 옮길 수 있게 두고, 실패 안내는 axiosInstance 가 띄운다
 * 처음 받는 동안 메뉴와 본문을 보이지 않는 것은 받기 전에 보이면 이용할 수 없는 센터에서 메뉴와 본문이 잠깐 보였다가 사라지기 때문이다 (사용자 지시 12-15)
 * 그 뒤에 다시 받는 동안에는 바로 앞의 결과를 돌려준다. 지점을 바꾸거나 추가하면 대표 웹 값을 처음 상태로 되돌려 다시 받는데(OwnerGymSwitchMenu),
 *   그때 메뉴를 숨겼다가 다시 그리면 이용할 수 있는 지점끼리 바꿀 때도 메뉴가 깜빡이고 머리줄 검색칸에 넣은 글자가 지워진다
 * 부르는 부품마다 앞의 결과를 따로 기억한다. 왼쪽 메뉴, 머리줄, 본문을 감싼 OwnerUsageGuard 는 대표 웹 틀이라 화면을 옮겨도 남고, 설정 탭은 설정 화면을 열 때 받아둔 값으로 바로 정한다
 */
export default function useOwnerCenterUsable() {
    const {data: center, isError} = useOwnerCenterQuery();
    // 바로 앞에 정한 결과. 한 번도 정하지 못했으면 null
    const [lastUsable, setLastUsable] = useState(null);

    // 지금 값으로 정한 결과. 받는 중이라 정할 수 없으면 null
    let currentUsable = null;
    if (center !== undefined) currentUsable = center.is_usable === 1;
    else if (isError) currentUsable = true;

    // 정한 결과가 바뀌면 렌더 중에 앞의 결과를 맞춘다 (React 문서 '이전 렌더의 정보 저장하기' 방식)
    if (currentUsable !== null && currentUsable !== lastUsable) setLastUsable(currentUsable);

    return currentUsable ?? lastUsable;
}
