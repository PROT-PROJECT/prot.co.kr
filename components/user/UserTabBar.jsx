import AppTabBar from "@/components/app/AppTabBar";

const tabItems = [
    {key: 'home', label: '홈', href: '/home', icon: '/images/app-tabbar/nav_home_unselected.svg', darkIcon: '/images/app-tabbar/nav_home_unselected_dark.svg', selectedIcon: '/images/app-tabbar/nav_home_selected.svg'},
    {key: 'trainer', label: '트레이너', href: '/trainers', icon: '/images/app-tabbar/nav_trainer.svg', darkIcon: '/images/app-tabbar/nav_trainer_dark.svg', selectedIcon: '/images/app-tabbar/nav_trainer_selected.svg'},
    {key: 'news', label: '소식', href: '/news', icon: '/images/app-tabbar/nav_news.svg', darkIcon: '/images/app-tabbar/nav_news_dark.svg', selectedIcon: '/images/app-tabbar/nav_news_selected.svg'},
    {key: 'my', label: '마이', href: '/mypage', icon: '/images/app-tabbar/nav_my.svg', darkIcon: '/images/app-tabbar/nav_my_dark.svg', selectedIcon: '/images/app-tabbar/nav_my_selected.svg'},
];

export default function UserTabBar({selectedTabKey}) {
    return <AppTabBar tabItems={tabItems} selectedTabKey={selectedTabKey}/>;
}
