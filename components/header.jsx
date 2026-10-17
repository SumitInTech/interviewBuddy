import { checkUser } from "@/lib/checkUser";
import { getBillingAndNotifications } from "@/actions/billing";
import { Button } from "./ui/button";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import RoleRedirect from "./RoleRedirect";
import AuthRefresh from "./AuthRefresh";
import NavbarClient from "./NavbarClient";

const Header = async () => {
  const user = await checkUser();
  const billingData = user ? await getBillingAndNotifications() : null;

  return (
    <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 sm:px-8 lg:px-10 py-3 border-b border-white/8 bg-black/75 backdrop-blur-xl">
      <Link href="/" className="shrink-0">
        <Image
          src="/logo.png"
          alt="InterviewBuddy Logo"
          width={100}
          height={100}
          className="h-10 sm:h-11 w-auto"
        />
      </Link>

      {user && <RoleRedirect role={user.role} />}

      <div className="flex items-center gap-2 sm:gap-3">
        <Show when="signed-out">
          <SignInButton mode="modal">
            <Button variant="ghost" size="sm">
              Sign in
            </Button>
          </SignInButton>
          <SignInButton mode="modal">
            <Button variant="gold" size="sm">
              Get started →
            </Button>
          </SignInButton>
        </Show>

        <Show when="signed-in">
          <AuthRefresh hasDbUser={!!user} />
          {user && (
            <NavbarClient
              user={{
                role: user.role,
                name: user.name,
                title: user.title,
                company: user.company,
                yearsExp: user.yearsExp,
                bio: user.bio,
                categories: user.categories,
                credits: user.credits,
                creditBalance: user.creditBalance,
                currentPlan: user.currentPlan,
              }}
              transactions={billingData?.transactions ?? []}
              notifications={billingData?.notifications ?? []}
            />
          )}
          <UserButton />
        </Show>
      </div>
    </nav>
  );
};

export default Header;
