import {AUTH_GUARDS} from "@/lib/util/constants";
import {redirectByToken} from "@/lib/util/guardEntry";

export default async function Page() {
    await redirectByToken(AUTH_GUARDS.trainer);
}
