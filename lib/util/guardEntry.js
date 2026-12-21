import {cookies} from "next/headers";
import {redirect} from "next/navigation";

export const redirectByToken = async (guard) => {
    const cookieStore = await cookies();
    redirect(cookieStore.has(guard.tokenCookie) ? guard.homePath : guard.loginPath);
};
