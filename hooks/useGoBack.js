import {useRouter} from "next/navigation";
import {hasBackHistory} from "@/lib/util/utils";

// 이전 화면으로 돌아가는 함수를 돌려준다. 돌아갈 기록이 없으면 fallbackHref 로 간다 (없으면 아무것도 하지 않는다)
// Figma 가 이전 화면으로의 이동(NAVIGATE)을 건 버튼도 이것을 쓴다. 링크로 이동하면 기록이 쌓여 기기 뒤로가기가 다시 그 화면으로 온다
// 돌아갈 기록은 hasBackHistory 로 본다. 이 사이트 안의 앞 기록만 세서, 다른 사이트나 새 탭에서 이 화면을 바로 열었거나 앞으로 가기 기록만 있으면 fallbackHref 로 간다
//   Navigation API 가 없는 브라우저는 history.length 로 보므로, 다른 사이트를 보다가 이 화면을 바로 열면 그 사이트로 돌아간다
export default function useGoBack(fallbackHref) {
    const router = useRouter();

    return () => {
        if (hasBackHistory()) {
            router.back();
            return;
        }
        if (fallbackHref) router.push(fallbackHref);
    };
}
