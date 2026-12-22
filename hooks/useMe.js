import useAuth from "@/hooks/useAuth";

// 회원앱 내 정보. 저장된 내 정보(useAuth 의 user)를 쓰고, 하이드레이션 전(서버 렌더 포함)에는 저장된 내 정보를 읽을 수 없어 서버 컴포넌트가 받아 준 내 정보(serverMe)를 쓴다 (회원 홈 SSR)
// serverMe 가 없는 화면(소식)은 CenterGuard 가 하이드레이션 뒤에만 그려서 늘 저장된 내 정보다
export default function useMe(serverMe = null) {
    const {user, isAuthenticated} = useAuth();

    return isAuthenticated ? user : serverMe;
}
