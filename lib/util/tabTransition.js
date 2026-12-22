import {TAB_TRANSITION_ENABLED} from "@/lib/util/constants";

// 하단 탭바(AppTabBar)로 화면을 옮길 때의 전환. 브라우저의 View Transitions 로 이전 화면을 찍어두고, 새 화면이 그 위에서 서서히 나타나게 한다
// 전환 모양(0.3초)은 public/css/tailwind.css 에 있다. 새 화면이 그려진 것은 주소가 바뀐 것으로 알고, 화면 틀의 TabTransitionFinisher 가 알려준다
// View Transitions 가 없는 브라우저(iOS 18 미만 등), 동작 줄이기(prefers-reduced-motion)를 켠 기기, TAB_TRANSITION_ENABLED 가 false 일 때는 전환 없이 바로 바뀐다

// 새 화면을 기다리는 최대 시간(ms). 기다리는 동안 브라우저는 이전 화면을 멈춰두고 누르는 것도 받지 않는다
// 서버에서 그리는 화면(회원앱 홈)처럼 받는 것이 늦으면 이 시간 뒤에 전환을 건너뛰어 멈춤을 풀고, 새 화면은 도착하는 대로 바로 바뀐다
const NewScreenWaitMs = 1000;

// 새 화면을 기다리고 있는 전환 {resolve, timer}
let pendingTransition = null;

export const canStartTabTransition = () => TAB_TRANSITION_ENABLED
    && typeof document.startViewTransition === 'function'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 새 화면이 그려졌다고 알린다. 기다리는 전환이 없으면 아무것도 하지 않는다
export const finishTabTransition = () => {
    if (pendingTransition === null) return;

    window.clearTimeout(pendingTransition.timer);
    pendingTransition.resolve();
    pendingTransition = null;
};

// 이전 화면을 찍은 뒤 navigate 로 화면을 옮기고, finishTabTransition 이 불리면 새 화면이 나타나기 시작한다
export const startTabTransition = (navigate) => {
    const transition = document.startViewTransition(() => new Promise(resolve => {
        // 앞의 전환이 아직 새 화면을 기다리고 있으면 먼저 끝낸다 (전환 도중 다른 탭을 누른 경우)
        finishTabTransition();
        const timer = window.setTimeout(() => {
            finishTabTransition();
            transition.skipTransition();
        }, NewScreenWaitMs);
        pendingTransition = {resolve, timer};
        navigate();
    }));

    // 건너뛴 전환(기다리는 시간 초과, 전환 도중 다른 탭을 누름, 앱이 백그라운드로 감, 키보드가 닫히며 화면 크기가 바뀜)은 ready 가 거부된다
    // 화면 이동은 그대로 일어나는 의도한 동작이라 콘솔 오류로 남기지 않는다. 화면을 옮기다 난 오류는 ready 가 아니라 finished 로 그대로 드러난다
    transition.ready.catch(() => {});
};
