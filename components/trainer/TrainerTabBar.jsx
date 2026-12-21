import AppTabBar from "@/components/app/AppTabBar";

const tabItems = [
    {key: 'home', label: '홈', href: '/trainer/home', icon: '/images/app-tabbar/nav_home_unselected.svg', darkIcon: '/images/app-tabbar/nav_home_unselected_dark.svg', selectedIcon: '/images/app-tabbar/nav_home_selected.svg'},
    {key: 'users', label: '회원', href: '/trainer/users', icon: '/images/app-tabbar/nav_users.svg', darkIcon: '/images/app-tabbar/nav_users_dark.svg', selectedIcon: '/images/app-tabbar/nav_users_selected.svg', iconWidth: 30, selectedIconWidth: 29},
    {key: 'schedule', label: '일정', href: '/trainer/schedule', icon: '/images/app-tabbar/nav_schedule.svg', darkIcon: '/images/app-tabbar/nav_schedule_dark.svg', selectedIcon: '/images/app-tabbar/nav_schedule_selected.svg'},
    {key: 'news', label: '소식', href: '/trainer/news', icon: '/images/app-tabbar/nav_news.svg', darkIcon: '/images/app-tabbar/nav_news_dark.svg', selectedIcon: '/images/app-tabbar/nav_news_selected.svg'},
    {key: 'my', label: '마이', href: '/trainer/mypage', icon: '/images/app-tabbar/nav_my.svg', darkIcon: '/images/app-tabbar/nav_my_dark.svg', selectedIcon: '/images/app-tabbar/nav_my_selected.svg'},
];

export default function TrainerTabBar({selectedTabKey}) {
    return <AppTabBar tabItems={tabItems} selectedTabKey={selectedTabKey} className="px-[10px] drop-shadow-[0px_2px_2px_rgba(15,23,42,0.04),0px_8px_12px_rgba(15,23,42,0.06)]"/>;
}
