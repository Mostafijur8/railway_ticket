import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, LockKeyhole, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/brand";
import { getServerApi } from "@/lib/server-api";

const profileSections = [
  { icon: UserRound, title: "Personal information", detail: "Your name and account details", href: "/profile/update", action: "Edit profile" },
  { icon: UsersRound, title: "Saved passengers", detail: "Keep travel companions ready for your next trip", href: "/profile/passengers", action: "Manage passengers" },
  { icon: ShieldCheck, title: "Account security", detail: "Password recovery and sign-in settings", href: "/forgot-password", action: "Account recovery" },
];

type ProfileUser = { id: string; name: string; email: string; phone: string; role: string; image?: string | null };

export default async function ProfilePage() {
  const result = await getServerApi<{ user: ProfileUser }>("auth/me");
  const user = result.data?.user ?? null;
  return (
    <main className="profile-page">
      <header className="profile-header">
        <Brand href="/" />
        <Link className="profile-back-link" href="/"><ArrowLeft size={15} /> Back to home</Link>
      </header>

      <div className="profile-content">
        <div className="profile-breadcrumb"><Link href="/">Home</Link><span>/</span><span>Profile</span></div>
        <div className="profile-title-row">
          <div>
            <span className="section-kicker">YOUR RAILWAY</span>
            <h1>Your profile</h1>
            <p>{user ? `Signed in as ${user.name}. Manage your account details here.` : "Personal details and preferences for your journeys."}</p>
          </div>
          <div className="profile-avatar">
            {user?.image ? <Image src={user.image} alt={`${user.name}'s profile`} width={58} height={58} unoptimized /> : <UserRound size={26} aria-hidden="true" />}
          </div>
        </div>

        <section className="profile-access-card" aria-labelledby="profile-access-title">
          <div className="profile-lock-icon"><LockKeyhole size={19} /></div>
          <div className="profile-access-copy">
            <span className="profile-status">{user ? `${user.role} ACCOUNT` : "SIGN IN REQUIRED"}</span>
            <h2 id="profile-access-title">{user ? user.name : "Your account details stay private."}</h2>
            <p>{user ? `${user.email} · ${user.phone}` : "Sign in to see your account details and manage your saved passengers and security settings."}</p>
            <div className="profile-actions">
              {user ? <Button asChild variant="green"><Link href="/logout">Sign out <ArrowUpRight size={15} /></Link></Button> : <Button asChild variant="green"><Link href="/login">Sign in <ArrowUpRight size={15} /></Link></Button>}
              <Link className="profile-create-link" href="/#search">Plan a journey</Link>
            </div>
          </div>
          <div className="profile-access-decoration" aria-hidden="true">✳</div>
        </section>

        <div className="profile-section-heading"><div><span className="section-kicker">ACCOUNT SETTINGS</span><h2>Everything in its place.</h2></div><span className="profile-private-note"><LockKeyhole size={13} /> Private to your account</span></div>
        <div className="profile-section-list">
          {profileSections.map(({ icon: Icon, title, detail, href, action }) => (
            <Link className={`profile-setting-row ${user ? '' : 'profile-setting-disabled'}`} href={user ? href : '/login'} key={title}>
              <span className="profile-setting-icon"><Icon size={18} /></span>
              <span className="profile-setting-text"><strong>{title}</strong><small>{detail}</small></span>
              <span className="profile-setting-lock">{user ? <>{action} <ArrowUpRight size={14} /></> : <><LockKeyhole size={15} /> Sign in to manage</>}</span>
            </Link>
          ))}
        </div>
        <p className="profile-footer-note">We only show information saved to your Railway account. Password recovery availability depends on the account service.</p>
      </div>
    </main>
  );
}
