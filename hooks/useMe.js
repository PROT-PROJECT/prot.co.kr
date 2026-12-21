import useAuth from "@/hooks/useAuth";

export default function useMe(serverMe = null) {
    const {user, isAuthenticated} = useAuth();

    return isAuthenticated ? user : serverMe;
}
