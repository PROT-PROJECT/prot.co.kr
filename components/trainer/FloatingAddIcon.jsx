import ThemeImg from "@/components/ThemeImg";

// 오른쪽 아래 빨간 + 버튼 안의 + 그림. 다크 시안은 + 가 회색이다. 버튼은 trainerClassNames 의 floatingButtonClassName 을 쓴다
export default function FloatingAddIcon() {
    return <ThemeImg className="flex-none" src="/images/trainer-users/icon_fab_plus.svg" darkSrc="/images/trainer-users/icon_fab_plus_dark.svg" width={25.2632} height={25.2632} alt=""/>;
}
