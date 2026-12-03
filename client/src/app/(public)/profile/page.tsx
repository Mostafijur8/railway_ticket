import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole, ShieldCheck, TrainFront, UserRound, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";

const profileSections = [
  { icon: UserRound, title: "Personal information", detail: "Your name and account details" },
  { icon: UsersRound, title: "Saved passengers", detail: "Keep travel companions ready for your next trip" },
  { icon: ShieldCheck, title: "Account security", detail: "Password and sign-in settings" },
];

export default function ProfilePage() {
  return (
    <main className="profile-page">
      <header className="profile-header">
        <Link className="brand" href="/" aria-label="Railway home">
          <span className="brand-mark" aria-hidden="true"><TrainFront size={19} strokeWidth={2.2} /></span>
          <span className="brand-name">railway<span>.</span></span>
        </Link>
        <Link className="profile-back-link" href="/"><ArrowLeft size={15} /> Back to home</Link>
      </header>

      <div className="profile-content">
        <div className="profile-breadcrumb"><Link href="/">Home</Link><span>/</span><span>Profile</span></div>
        <div className="profile-title-row">
          <div>
            <span className="section-kicker">YOUR RAILWAY</span>
            <h1>Your profile</h1>
            <p>Personal details and preferences for your journeys.</p>
          </div>
          <div className="profile-avatar" aria-hidden="true"><UserRound size={26} /></div>
        </div>

        <section className="profile-access-card" aria-labelledby="profile-access-title">
          <div className="profile-lock-icon"><LockKeyhole size={19} /></div>
          <div className="profile-access-copy">
            <span className="profile-status">ACCOUNT SETUP IN PROGRESS</span>
            <h2 id="profile-access-title">Your account details stay private.</h2>
            <p>Authentication is not connected yet, so profile details cannot be shown or changed. Once account access is ready, your saved passengers and security settings will appear here.</p>
            <div className="profile-actions">
              <Button asChild variant="green"><Link href="/">Return home <ArrowUpRight size={15} /></Link></Button>
              <Link className="profile-create-link" href="/#search">Plan a journey</Link>
            </div>
          </div>
          <div className="profile-access-decoration" aria-hidden="true">✳</div>
        </section>

        <div className="profile-section-heading"><div><span className="section-kicker">ACCOUNT SETTINGS</span><h2>Everything in its place.</h2></div><span className="profile-private-note"><LockKeyhole size={13} /> Private to your account</span></div>
        <div className="profile-section-list">
          {profileSections.map(({ icon: Icon, title, detail }) => (
            <article className="profile-setting-row" key={title} aria-disabled="true">
              <span className="profile-setting-icon"><Icon size={18} /></span>
              <span className="profile-setting-text"><strong>{title}</strong><small>{detail}</small></span>
              <span className="profile-setting-lock"><LockKeyhole size={15} /><span>Sign in to manage</span></span>
            </article>
          ))}
        </div>
        <p className="profile-footer-note">We only show information saved to your Railway account. No profile data is available in this session.</p>
      </div>
    </main>
  );
}
