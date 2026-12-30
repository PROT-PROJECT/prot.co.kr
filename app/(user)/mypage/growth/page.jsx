import GrowthOverview from "@/components/user/GrowthOverview";

// 회원앱 나의 성장. Figma 2017:33467(첫 출석 전 1876:48401), 390x844 기준. 화면은 GrowthOverview 가 그린다
// 체크인 화면과 마이의 나의 성장 바로가기(1030:3694, 1005:7331)가 이 화면으로 온다
export default function Page() {
    return <GrowthOverview/>;
}
