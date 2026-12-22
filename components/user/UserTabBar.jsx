import AppTabBar from "@/components/app/AppTabBar";

// 회원앱 하단 탭바. Figma 수정본 Bottom Navigation (Role=Member) 인스턴스, 탭 4개
// Figma 탭 자리는 왼쪽 6px 부터 91.19px 간격이라 탭바를 좌우 여백 없이 넷으로 나눈다 (탭 가운데가 Figma 와 2px 안쪽으로 맞는다)
// Figma 탭바 아래 위치는 화면마다 20 ~ 29px 로 달라서 탭을 오가도 같은 자리에 보이게 29px 로 통일한다 (퍼블리싱 결정.md)
// 이동: 홈 /home, 트레이너 /trainers (1:7887), 소식 /news (1:4875), 마이 /mypage (1:5194)
const tabItems = [
    {key: 'home', label: '홈', href: '/home', icon: '/images/app-tabbar/nav_home_unselected.svg', darkIcon: '/images/app-tabbar/nav_home_unselected_dark.svg', selectedIcon: '/images/app-tabbar/nav_home_selected.svg'},
    {key: 'trainer', label: '트레이너', href: '/trainers', icon: '/images/app-tabbar/nav_trainer.svg', darkIcon: '/images/app-tabbar/nav_trainer_dark.svg', selectedIcon: '/images/app-tabbar/nav_trainer_selected.svg'},
    {key: 'news', label: '소식', href: '/news', icon: '/images/app-tabbar/nav_news.svg', darkIcon: '/images/app-tabbar/nav_news_dark.svg', selectedIcon: '/images/app-tabbar/nav_news_selected.svg'},
    {key: 'my', label: '마이', href: '/mypage', icon: '/images/app-tabbar/nav_my.svg', darkIcon: '/images/app-tabbar/nav_my_dark.svg', selectedIcon: '/images/app-tabbar/nav_my_selected.svg'},
];

// selectedTabKey: 지금 화면의 탭 (tabItems 의 key)
export default function UserTabBar({selectedTabKey}) {
    return <AppTabBar tabItems={tabItems} selectedTabKey={selectedTabKey}/>;
}
