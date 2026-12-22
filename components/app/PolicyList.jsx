// 약관 글의 항, 호 목록. 회원앱, 트레이너앱 약관(PolicyDocument)과 대표 웹 약관(OwnerPolicyDocument)이 같이 쓴다
// isOrdered 가 false 면 번호 없이 점으로 그린다. 항목 안에 다시 넣은 목록은 가, 나, 다로 매긴다
export default function PolicyList({isOrdered = true, children}) {
    const Tag = isOrdered ? 'ol' : 'ul';

    return <Tag className={`flex flex-col gap-[6px] pl-[22px] [&_ol]:mt-[6px] [&_ol]:list-[hangul] ${isOrdered ? 'list-decimal' : 'list-disc'}`}>{children}</Tag>;
}
