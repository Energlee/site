import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function LoginButton() {
    return (
        <Link href="/auth/login">
            <Button variant="primary" size="sm">
                Sign In
            </Button>
        </Link>
    );
}
