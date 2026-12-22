'use client';

import {useEffect} from "react";
import {usePathname} from "next/navigation";
import {finishTabTransition} from "@/lib/util/tabTransition";

// 하단 탭바 이동 전환(lib/util/tabTransition)에 새 화면이 그려졌다고 알린다. 화면 틀(AppFrame)이 그려서 화면을 옮겨도 남아있다
// 주소는 새 화면과 같이 바뀌므로, 주소가 바뀐 뒤에 알리면 전환이 새 화면을 찍는다
export default function TabTransitionFinisher() {
    const pathname = usePathname();

    useEffect(() => {
        finishTabTransition();
    }, [pathname]);

    return null;
}
