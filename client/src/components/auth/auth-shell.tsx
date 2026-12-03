import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, ShieldCheck, TrainFront } from 'lucide-react';
import { Brand } from '@/components/brand';

type AuthVariant = 'signin' | 'signup' | 'logout';

type AuthShellProps = {
  children: React.ReactNode;
  variant?: AuthVariant;
};

const visualCopy: Record<
  AuthVariant,
  {
    visualLabel: string;
    edition: string;
    kicker: string;
    title: React.ReactNode;
    subtitle: string;
    routeLabel: string;
    routeMeta: string;
    from: string;
    to: string;
    nextLabel: string;
    nextValue: string;
  }
> = {
  signin: {
    visualLabel: 'Sign in to Railway',
    edition: 'A QUIETER WAY TO GO',
    kicker: 'THE JOURNEY IS YOURS',
    title: (
      <>
        Good journeys
        <br />
        begin with a
        <br />
        <em>simple hello.</em>
      </>
    ),
    subtitle:
      'Sign in and pick up right where you left off — your plans, passengers, and next adventure, all together.',
    routeLabel: 'YOUR NEXT ROUTE',
    routeMeta: 'APP-ISSUED JOURNEYS',
    from: 'DHAKA',
    to: 'CHATTOGRAM',
    nextLabel: 'NEXT STOP',
    nextValue: 'SOMEWHERE NEW',
  },
  signup: {
    visualLabel: 'Create a Railway account',
    edition: 'A NEW WAY TO GO',
    kicker: 'YOUR JOURNEY STARTS HERE',
    title: (
      <>
        New places,
        <br />
        new stories,
        <br />
        <em>one hello away.</em>
      </>
    ),
    subtitle:
      'Create your account and keep every booking, passenger, and little travel plan in one calm place.',
    routeLabel: 'YOUR FIRST JOURNEY',
    routeMeta: 'ONE ACCOUNT, EVERY STOP',
    from: 'START HERE',
    to: 'ANYWHERE',
    nextLabel: 'THE WINDOW SEAT',
    nextValue: 'IS YOURS',
  },
  logout: {
    visualLabel: 'Sign out of Railway',
    edition: 'UNTIL NEXT TIME',
    kicker: 'SEE YOU SOON',
    title: (
      <>
        Every journey
        <br />
        deserves a
        <br />
        <em>quiet goodbye.</em>
      </>
    ),
    subtitle:
      'Your session is ending, but your plans will be waiting. Sign back in whenever you are ready to go again.',
    routeLabel: 'THIS SESSION',
    routeMeta: 'SIGNING OUT SAFELY',
    from: 'THIS DEVICE',
    to: 'SEE YOU SOON',
    nextLabel: 'YOUR NEXT STOP',
    nextValue: 'WHEREVER YOU LIKE',
  },
};

export function AuthShell({ children, variant = 'signin' }: AuthShellProps) {
  const copy = visualCopy[variant];

  return (
    <main className={`auth-page auth-page-${variant}`}>
      <section className="auth-visual" aria-label={copy.visualLabel}>
        <div className="auth-visual-media">
          <Image
            className="auth-visual-image"
            src="/images/train-station-hero.jpg"
            alt=""
            fill
            sizes="(max-width: 900px) 100vw, 46vw"
            preload
          />
          <div className="auth-visual-shade" aria-hidden="true" />
        </div>
        <div className="auth-visual-inner">
          <header className="auth-visual-top">
            <Brand href="/" />
            <span className="auth-edition">{copy.edition}</span>
          </header>

          <div className="auth-visual-mid">
            <span className="auth-visual-kicker">
              <span className="auth-visual-rule" aria-hidden="true" />
              {copy.kicker}
            </span>
            <h2 className="auth-visual-title">{copy.title}</h2>
            <p className="auth-visual-sub">{copy.subtitle}</p>
          </div>

          <div className="auth-visual-bottom">
            <div className="auth-route-card" aria-hidden="true">
              <div className="auth-route-top">
                <span>{copy.routeLabel}</span>
                <span>{copy.routeMeta}</span>
              </div>
              <div className="auth-route-line">
                <span className="auth-stop">
                  <span className="auth-stop-dot" />
                  {copy.from}
                </span>
                <span className="auth-track">
                  <span className="auth-track-fill" />
                  <span className="auth-train">
                    <TrainFront size={14} />
                  </span>
                </span>
                <span className="auth-stop auth-stop-end">
                  <span className="auth-stop-dot" />
                  {copy.to}
                </span>
              </div>
              <div className="auth-route-foot">
                <span>{copy.nextLabel}</span>
                <strong>
                  {copy.nextValue} <span aria-hidden="true">✳</span>
                </strong>
              </div>
            </div>
            <a
              className="auth-photo-credit"
              href="https://unsplash.com/photos/a-train-station-with-a-train-on-the-tracks-sCjuBdsDtjQ"
              target="_blank"
              rel="noreferrer"
            >
              Photo by David Sam on Unsplash <ArrowUpRight size={10} />
            </a>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <header className="auth-panel-head">
          <Brand href="/" className="auth-panel-brand" />
          <Link className="auth-back" href="/">
            <ArrowLeft size={14} />
            Back to home
          </Link>
          <span className="auth-secure-chip">
            <ShieldCheck size={13} />
            PRIVATE BY DEFAULT
          </span>
        </header>

        <div className="auth-panel-body">
          <div className="auth-panel-content">{children}</div>
        </div>

        <footer className="auth-panel-foot">
          <span>© 2026 RAILWAY</span>
          <span>
            YOUR JOURNEY, YOUR WAY <b aria-hidden="true">✳</b>
          </span>
        </footer>
      </section>
    </main>
  );
}
