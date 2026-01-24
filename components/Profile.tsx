import { auth0 } from "../lib/auth0";
import LogoutButton from "./LogoutButton";
import Image from "next/image";

export default async function Profile() {
    const session = await auth0.getSession();

    if (!session?.user) {
        return null;
    }

    const { user } = session;

    return (
        <div className="flex items-center gap-3 p-2 bg-slate-100 rounded-lg">
            {user.picture && (
                <Image
                    src={user.picture}
                    alt={user.name || "User"}
                    className="w-10 h-10 rounded-full border border-slate-200"
                    width={40}
                    height={40}
                />
            )}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">
                    {user.name}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
            <LogoutButton />
        </div>
    );
}
