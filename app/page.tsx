import { redirect } from "next/navigation";
import { getAuth0Client } from "@/lib/auth0";

export default async function Home() {
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();

  if (session?.user) {
    redirect("/dashboard");
  }

  redirect("/login");
}
