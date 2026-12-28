import {useRouter} from "next/navigation";
import {isPathUnder} from "@/lib/util/utils";

/*
 * 여러 화면을 거치는 흐름(센터 검색 → 길찾기 → 이 센터 선택하기 같은)을 끝내고 destination 으로 가는 함수를 돌려준다
 * 마지막 화면만 바꿔 넣으면(replace) 흐름의 앞 화면 기록이 남아서, 도착한 화면에서 뒤로가기를 누르면 끝낸 흐름 화면이 다시 나온다
 * 그래서 흐름에 들어오기 전 기록으로 되감는다. 지금 기록부터 앞으로 이어진 flowPath 아래 주소의 기록을 흐름으로 본다 (Navigation API 의 navigation.entries)
 *   흐름 바로 앞 기록이 destination 이면 그 기록으로 돌아간다 (마이 → 헬스장 변경 → 마이, 헬스장 관리 → 헬스장 추가 → 헬스장 관리, 트레이너 홈 → 헬스장 추가 → 트레이너 홈)
 *   아니면 흐름의 첫 기록으로 돌아가 그 자리를 destination 으로 바꿔 넣는다. 흐름 앞의 기록은 그대로 둔다 (가입의 센터 선택 → 홈, 트레이너 가입 → 헬스장 추가 → 트레이너 홈)
 *     돌아간 뒤 바꿔 넣으므로 destination 을 받는 동안 흐름의 첫 화면이 잠깐 보일 수 있다
 *   흐름이 지금 화면 하나뿐이면 바꿔 넣기만 한다
 *   흐름의 첫 기록이 다른 문서(흐름 도중에 화면을 새로 불러왔거나, 배포 뒤 Next 가 문서 이동으로 화면을 연 경우)여도 바꿔 넣기만 한다
 *     다른 문서로 되감으면 지금 문서가 내려가 popstate 를 받지 못해서, 바꿔 넣지 못하고 흐름의 첫 화면에 남기 때문이다
 * Navigation API 가 없는 브라우저는 앞 기록의 주소를 알 수 없어 예전처럼 지금 화면만 바꿔 넣는다 (hasBackHistory 와 같은 기준)
 * 되감은 뒤 바꿔 넣는 것은 같은 문서 기록으로 되감아 popstate 를 받은 뒤에 한다. Next 라우터가 먼저 붙인 popstate 처리로 되감은 화면을 맞춘 다음이다
 * flowPath: 흐름 화면들의 공통 주소 (예: /mypage/center 는 /mypage/center, /mypage/center/map 을 흐름으로 본다). 공통 주소가 없으면 배열로 넘긴다
 */
export default function useExitFlow(flowPath) {
    const router = useRouter();

    // 기록의 url 은 주소를 알 수 없는 기록이면 null 이다 (다른 출처 기록은 navigation.entries 에 들어오지 않는다)
    const isFlowEntry = (entry) => entry.url !== null && [flowPath].flat().some(path => isPathUnder(new URL(entry.url).pathname, path));

    // 주소의 경로와 쿼리 (출처를 뺀 값으로 비교한다)
    const toPathWithSearch = (url) => {
        const parsedUrl = new URL(url, window.location.origin);
        return `${parsedUrl.pathname}${parsedUrl.search}`;
    };

    return (destination) => {
        const navigation = window.navigation;
        const currentIndex = navigation ? navigation.currentEntry.index : -1;

        if (currentIndex < 0) {
            router.replace(destination);
            return;
        }

        const entries = navigation.entries();
        let firstFlowIndex = currentIndex;
        while (firstFlowIndex > 0 && isFlowEntry(entries[firstFlowIndex - 1])) firstFlowIndex -= 1;

        const entryBeforeFlow = entries[firstFlowIndex - 1];
        const isEntryBeforeDestination = entryBeforeFlow !== undefined && entryBeforeFlow.url !== null
            && toPathWithSearch(entryBeforeFlow.url) === toPathWithSearch(destination);

        if (isEntryBeforeDestination) {
            window.history.go(firstFlowIndex - 1 - currentIndex);
            return;
        }

        if (firstFlowIndex === currentIndex || !entries[firstFlowIndex].sameDocument) {
            router.replace(destination);
            return;
        }

        window.addEventListener('popstate', () => router.replace(destination), {once: true});
        window.history.go(firstFlowIndex - currentIndex);
    };
}
