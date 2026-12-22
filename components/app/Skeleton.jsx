// 로딩 중에 내용 자리를 채우는 회색 상자. 회원앱, 트레이너앱이 같이 쓴다
// 크기, 모서리, 여백은 로딩 뒤 그 자리에 올 요소와 같게 className 으로 준다 (글자 줄은 글자 크기만큼의 높이에 줄 높이와의 차이를 위아래 여백으로 준다)
// 화면마다 로딩 뒤 화면과 같은 배치로 이 상자를 놓은 스켈레톤을 만들고, 그 스켈레톤을 감싸는 상자에 aria-busy 를 둔다
// as: 그릴 태그. 글 줄(p) 안에 넣을 때는 span 을 준다 (p 안에 div 를 두면 하이드레이션이 어긋난다)
export default function Skeleton({className = '', as: Tag = 'div'}) {
    return (
        <Tag
            aria-hidden="true"
            className={`animate-pulse bg-[var(--prot-color-supporting-efefef)] dark:bg-[var(--prot-dark-surface-selected)] ${className}`}
        />
    );
}
