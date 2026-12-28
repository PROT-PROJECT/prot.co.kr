import {NextResponse} from "next/server";

// Apple 은 로그인 결과를 POST 로 보낸다. 화면에서 읽을 수 있게 짧게 사는 쿠키에 담아 결과 화면으로 넘긴다. 이름은 주소에 남기지 않는다
export async function POST(request) {
    const form = await request.formData();
    const data = {code: form.get('code'), state: form.get('state'), name: ''};

    try {
        const {name} = JSON.parse(form.get('user') ?? '{}');
        data.name = `${name?.lastName ?? ''}${name?.firstName ?? ''}`.slice(0, 50);
    } catch {
        // 이름은 처음 한 번만 오고 없어도 가입할 수 있다
    }

    // 프록시 뒤에서 request.url 이 내부 주소일 수 있어 상대 주소로 보낸다
    const response = new NextResponse(null, {status: 303, headers: {Location: '/sign-in/apple/done'}});
    response.cookies.set('prot_apple_login', JSON.stringify(data), {maxAge: 60, path: '/sign-in', sameSite: 'lax', secure: request.headers.get('x-forwarded-proto') === 'https'});

    return response;
}
