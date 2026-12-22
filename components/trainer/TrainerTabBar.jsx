import AppTabBar from "@/components/app/AppTabBar";

// 트레이너앱 하단 탭바. Figma 수정본 Bottom Navigation (Role=Trainer) 인스턴스, 탭 5개
// Figma 탭 자리는 68px 간격(탭 76px 이 8px 씩 겹친다)이라 좌우 10px 을 비우고 다섯으로 나눈다. 회원앱 탭바에 없는 바깥 그림자 두 겹이 있다
// Figma 위치는 아래 20px(홈, 회원, 일정, 마이)과 아래 29px + 120px 띠(소식, 전체일정) 두 가지라 회원앱 탭바와 같은 아래 29px + 띠로 통일했다 (퍼블리싱 결정 트레이너앱.md)
// 회원 아이콘은 Figma 28px 자리보다 그림이 넓다 (보통 30px, 선택 29px)
// 이동: 홈 /trainer/home (1:10657), 회원 /trainer/users (1:11689), 일정 /trainer/schedule (1:9306), 소식 /trainer/news (1:9207), 마이 /trainer/mypage (1:8441)
const tabItems = [
    {key: 'home', label: '홈', href: '/trainer/home', icon: '/images/app-tabbar/nav_home_unselected.svg', darkIcon: '/images/app-tabbar/nav_home_unselected_dark.svg', selectedIcon: '/images/app-tabbar/nav_home_selected.svg'},
    {key: 'users', label: '회원', href: '/trainer/users', icon: '/images/app-tabbar/nav_users.svg', darkIcon: '/images/app-tabbar/nav_users_dark.svg', selectedIcon: '/images/app-tabbar/nav_users_selected.svg', iconWidth: 30, selectedIconWidth: 29},
    {key: 'schedule', label: '일정', href: '/trainer/schedule', icon: '/images/app-tabbar/nav_schedule.svg', darkIcon: '/images/app-tabbar/nav_schedule_dark.svg', selectedIcon: '/images/app-tabbar/nav_schedule_selected.svg'},
    {key: 'news', label: '소식', href: '/trainer/news', icon: '/images/app-tabbar/nav_news.svg', darkIcon: '/images/app-tabbar/nav_news_dark.svg', selectedIcon: '/images/app-tabbar/nav_news_selected.svg'},
    {key: 'my', label: '마이', href: '/trainer/mypage', icon: '/images/app-tabbar/nav_my.svg', darkIcon: '/images/app-tabbar/nav_my_dark.svg', selectedIcon: '/images/app-tabbar/nav_my_selected.svg'},
];

// selectedTabKey: 지금 화면의 탭 (tabItems 의 key)
export default function TrainerTabBar({selectedTabKey}) {
    return <AppTabBar tabItems={tabItems} selectedTabKey={selectedTabKey} className="px-[10px] drop-shadow-[0px_2px_2px_rgba(15,23,42,0.04),0px_8px_12px_rgba(15,23,42,0.06)]"/>;
}
