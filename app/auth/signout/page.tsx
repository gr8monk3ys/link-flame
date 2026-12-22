import Link from "next/link";
import { signOut } from "@/auth";
import { AuthPage } from "@/components/account/AuthPage";
import { Button } from "@/components/ui/button";

export default function SignOutPage() {
  return (
    <AuthPage art="home" title="Sign out?" intro="Your orders and downloads stay in your account.">
      <div className="flex flex-wrap gap-3">
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <Button type="submit" size="lg">
            Sign out
          </Button>
        </form>
        <Button asChild size="lg" variant="outline">
          <Link href="/account">Stay signed in</Link>
        </Button>
      </div>
    </AuthPage>
  );
}
