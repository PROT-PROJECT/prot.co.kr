import Img from "@/components/Img";

export default function ThemeImg({darkSrc, className = '', ...imgProps}) {
    return (
        <span className="contents">
            <Img {...imgProps} className={`${className} dark:hidden`}/>
            <Img {...imgProps} src={darkSrc} className={`${className} light:hidden`}/>
        </span>
    );
}
