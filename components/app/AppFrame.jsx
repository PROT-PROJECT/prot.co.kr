import StatusBarCover from "@/components/app/StatusBarCover";
import TabTransitionFinisher from "@/components/app/TabTransitionFinisher";

// 앱(웹뷰) 화면 틀. 회원앱(app/(user)/layout.jsx)과 트레이너앱(app/trainer/layout.jsx)이 같이 쓴다
// 앱 화면이라 PC 브라우저에서도 모바일 화면처럼 가운데 좁은 폭으로 보여 준다
// 화면에 고정되는 요소(하단 탭바 등)도 이 폭을 넘지 않게 --app-max-width 를 쓴다
// 상태바는 그리지 않고(기기가 그린다), 루트 viewport 가 viewport-fit=cover 라 iOS 에서 본문이 상태바 밑으로 들어가지 않게 위 안전 영역만큼 비운다
// 아래도 홈 인디케이터 자리(아래 안전 영역)만큼 비운다. 하단 고정 요소(탭바, 버튼 줄)가 아래 안전 영역만큼 올라가있어서, 화면마다 고정 요소 높이로 둔 아래 여백(pb-[120px] 등)에 이 여백이 더해져 본문 끝이 가리지 않는다
// 화면 높이를 채우는 화면(min-h-[calc(100dvh-...)])은 위아래 안전 영역을 모두 빼야 스크롤이 생기지 않는다
// 앱처럼 버튼, 탭바, 제목을 길게 눌러도 글자가 선택되지 않게 막는다(select-none). 입력칸과 사람이 쓴 글(메시지, 소식 본문, 문의, 코멘트, 소개, 한마디, 요청 사항, 메모, 약관)은 쓰는 곳에서 select-text 로 다시 연다
//   iOS 웹뷰는 글자 선택 막기가 안쪽 요소까지 이어져 입력칸에 글을 못 넣게 될 수 있어서 input, textarea 는 여기서 연다
// 버튼, 링크를 누르는 동안 흐리게 해서 눌린 것을 보여준다 (app-press-feedback, public/css/tailwind.css)
// PC 에서는 화면 전체의 스크롤바를 숨겨서, 스크롤이 생기는 화면과 생기지 않는 화면을 오가도 앱 폭이 옆으로 밀리지 않게 한다 (app-root-scrollbar-hidden, public/css/tailwind.css)
// 하단 탭바 이동 전환이 새 화면을 기다리므로 새 화면이 그려진 것을 알리는 TabTransitionFinisher 를 같이 그린다
export default function AppFrame({children}) {
    return (
        <div className="mx-auto min-h-screen max-w-[var(--app-max-width)] select-none app-press-feedback app-root-scrollbar-hidden bg-[var(--prot-color-supporting-fcfcfc)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] font-['Pretendard',sans-serif] break-keep wrap-anywhere text-[color:var(--prot-color-text-primary)] [--app-max-width:480px] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)] [&_input]:select-text [&_textarea]:select-text">
            {children}
            <StatusBarCover/>
            <TabTransitionFinisher/>
        </div>
    );
}
