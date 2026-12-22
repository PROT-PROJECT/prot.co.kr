import Img from "@/components/Img";

// 다크 모드일 때 darkSrc 이미지로 바꿔 보여준다. 나머지 props 는 Img 와 같다
// 다크 모드는 기기 설정이나 화면 모드(html 의 data-theme, lib/util/themeMode.js)로 정해져서, 두 이미지를 모두 그리고 dark:, light: 변형으로 하나를 숨긴다 (tailwind.css)
//   기기 설정만 보는 <picture> 의 media 로는 화면 모드를 따르지 못한다. 숨긴 이미지는 화면에 나오지 않아 지연 로딩(next/image 기본값)이면 받지 않는다
// 감싼 span 은 배치에 끼어들지 않게 contents 로 둔다. 변형이 붙은 hidden 은 Tailwind 가 변형 없는 클래스보다 뒤에 두어서, className 에 display 클래스가 있어도 숨긴다
export default function ThemeImg({darkSrc, className = '', ...imgProps}) {
    return (
        <span className="contents">
            <Img {...imgProps} className={`${className} dark:hidden`}/>
            <Img {...imgProps} src={darkSrc} className={`${className} light:hidden`}/>
        </span>
    );
}
