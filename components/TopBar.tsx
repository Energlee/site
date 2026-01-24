import Profile from "./Profile";
import LoginButton from "./LoginButton";
import { auth0 } from "../lib/auth0";
import { TopBarClient } from "./TopBarClient";

export default async function TopBar() {
    const session = await auth0.getSession();

    return (
        <TopBarClient>
            {session ? <Profile /> : <LoginButton />}
        </TopBarClient>
    );
}
