import Link from "next/link";
import AuthLogo from "@/components/owner/AuthLogo";
import {OWNER_PRIVACY_PATH, OWNER_TERMS_PATH} from "@/lib/util/constants";

// 대표 웹 로그인, 센터 가입 화면 틀 (왼쪽 메뉴와 머리줄이 없는 화면)
// Figma 로그인 · 헬스장 코드(1:14414), 센터 가입 · 헬스장 정보(1:14450), 센터 가입 · 코드 발급 완료(1:14519). 다크 31:32217, 31:32253, 31:32322
// 왼쪽: 로고와 PROT Admin, 소개 글(hero), 아래 저작권 문구와 약관 링크. 오른쪽: 화면마다 다른 입력 묶음(children)
// 약관 링크(서비스 이용약관, 개인정보처리방침)는 Figma 에 없다. 입력하던 값이 남게 새 탭으로 연다 (사용자 지시 12-14)
// Figma 는 1440x960 고정 프레임에 절대 좌표로 그렸다. 화면 폭이 바뀌어도 따라가게 화면을 반으로 나누고, 오른쪽 묶음은 가운데 선에서 formAreaClassName 의 pl 만큼 떨어뜨린다
// 세로는 소개 글과 입력 묶음을 각각 가운데 정렬하고, Figma 가 가운데에서 치우치게 그린 만큼을 heroClassName, formAreaClassName 의 pt, pb 로 준다 (높이 960 에서 Figma 자리, 낮은 화면에서도 잘리지 않게)
// Figma 로고 자리는 1440 프레임 두 개가 x 57, 1442 프레임(로그인)이 x 58 이다. 1440 프레임 값(57)으로 통일했다
// hero: 왼쪽 소개 글, heroClassName: 소개 글 세로 치우침(pt), formAreaClassName: 입력 묶음 가로 자리(pl)와 세로 치우침(pt, pb), formClassName: 입력 묶음 최대 폭
export default function AuthShell({hero, heroClassName = '', formAreaClassName = '', formClassName = '', children}) {
    return (
        <div className="grid min-h-screen grid-cols-2 bg-[var(--prot-color-supporting-f5f4f4)] dark:bg-[var(--prot-dark-background-main)]">
            {/* 위아래 사이 간격(gap)은 낮은 화면에서 소개 글이 로고, 저작권 문구에 붙지 않게 둔 최소 간격이다. 가운데 정렬 자리는 바꾸지 않는다 */}
            <div className="flex min-h-screen min-w-0 flex-col gap-[24px] pb-[53.34px]">
                <AuthLogo className="pt-[55.43px] pl-[57px]"/>
                <div className={`my-auto pr-[24px] pl-[56px] ${heroClassName}`}>
                    {hero}
                </div>
                <div className="flex flex-none flex-wrap gap-x-[16px] gap-y-[4px] pr-[24px] pl-[56px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    <p>© {new Date().getFullYear()} PROT Inc.</p>
                    <Link href={OWNER_TERMS_PATH} target="_blank">서비스 이용약관</Link>
                    <Link href={OWNER_PRIVACY_PATH} target="_blank" className="font-bold">개인정보처리방침</Link>
                </div>
            </div>

            {/* 위아래 24px 는 낮은 화면에서 입력 묶음이 화면 끝에 붙지 않게 둔 최소 여백이다 */}
            <div className={`flex min-h-screen min-w-0 flex-col pr-[24px] ${formAreaClassName}`}>
                <div className={`my-auto w-full ${formClassName}`}>
                    {children}
                </div>
            </div>
        </div>
    );
}
