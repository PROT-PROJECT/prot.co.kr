// 겹쳐 띄운 화면의 전환 곡선. Figma EASE_OUT 으로 열고, CLOSE 에는 전환 값이 없어서 곡선을 뒤집은 EASE_IN 으로 닫는다
// Tailwind 의 ease-out 은 cubic-bezier(0,0,0.2,1) 로 Figma EASE_OUT 과 다른 곡선이라 쓰지 않는다
// Tailwind 가 클래스를 찾는 곳(components)에 둬야 해서 hooks, lib 가 아니라 여기에 둔다
export const openEasingClassName = 'ease-[cubic-bezier(0,0,0.58,1)]';
export const closeEasingClassName = 'ease-[cubic-bezier(0.42,0,1,1)]';
