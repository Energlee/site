import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function LogoutButton() {
    return (
        <Link href="/auth/logout">
            <Button variant="ghost" size="sm" className="text-xs text-slate-500 hover:text-red-500">
                Sign Out
            </Button>
        </Link>
    );
}
