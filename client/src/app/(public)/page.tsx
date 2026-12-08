'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Search,
  Sparkles,
  TicketCheck,
  TrainFront,
  Users,
  WalletCards,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/toast-provider';
import { Brand } from '@/components/brand';
import { DesktopNavigation } from '@/components/desktop-navigation';
import { MobileNavigation } from '@/components/mobile-navigation';
import { Input } from '@/components/ui/input';
import { StationSelect, type StationChoice } from '@/components/station-select';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const steps = [
  {
    number: '01',
    title: 'Find your route',
    text: 'Choose where you’re going and when you’d like to travel.',
  },
  {
    number: '02',
    title: 'Book and pay',
    text: 'Review your journey and complete payment through the available booking flow.',
  },
  {
    number: '03',
    title: 'Get your ticket',
    text: 'Once your booking is confirmed, access your app-issued ticket in one place.',
  },
];

const features = [
  {
    icon: <Search size={19} />,
    title: 'Simple search',
    text: 'Find a journey with just a few details.',
  },
  {
    icon: <TicketCheck size={19} />,
    title: 'Your trips, together',
    text: 'Keep track of bookings in one convenient place.',
  },
  {
    icon: <WalletCards size={19} />,
    title: 'A smoother journey',
    text: 'Clear steps and useful updates from search to travel.',
  },
];

function formatTrainType(value: string): string {
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

type ActiveTrain = {
  _id: string;
  id?: string;
  name: string;
  number: string;
  type: string;
  isActive: boolean;
};

export default function Home() {
  const router = useRouter();
  const toast = useToast();
  const [message, setMessage] = useState('');
  const [fromStation, setFromStation] = useState<StationChoice | null>(null);
  const [toStation, setToStation] = useState<StationChoice | null>(null);
  const [fromText, setFromText] = useState('');
  const [toText, setToText] = useState('');
  const [activeTrains, setActiveTrains] = useState<ActiveTrain[]>([]);
  const [showAllActiveTrains, setShowAllActiveTrains] = useState(false);
  const [activeTrainsLoading, setActiveTrainsLoading] = useState(true);
  const [activeTrainsUnavailable, setActiveTrainsUnavailable] = useState(false);
  const visibleActiveTrains = showAllActiveTrains ? activeTrains : activeTrains.slice(0, 6);

  useEffect(() => {
    let active = true;
    fetch('/api/railway/railway/trains/active', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Active train service unavailable');
        const result = await response.json() as { data?: ActiveTrain[] };
        return Array.isArray(result.data) ? result.data : [];
      })
      .then((trains) => {
        if (active) setActiveTrains(trains);
      })
      .catch(() => {
        if (active) setActiveTrainsUnavailable(true);
      })
      .finally(() => {
        if (active) setActiveTrainsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const date = String(form.get('date') ?? '');

    if (!fromStation || !toStation) {
      const notice = 'Choose your starting point and destination from the station list.';
      setMessage(notice);
      toast('error', notice);
    } else if (fromStation.id === toStation.id) {
      const notice = 'Choose two different stations for your journey.';
      setMessage(notice);
      toast('error', notice);
    } else if (!date) {
      const notice = 'Choose a date for your journey.';
      setMessage(notice);
      toast('error', notice);
    } else {
      const query = new URLSearchParams({
        fromStation: fromStation.id,
        toStation: toStation.id,
        fromName: fromStation.name,
        toName: toStation.name,
        journeyDate: date,
        passengers: String(form.get('passengers') ?? '1'),
      });
      router.push(`/trains?${query.toString()}`);
    }
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" /> A better way to plan your next journey{' '}
        <span className="announcement-arrow">↗</span>
      </div>
      <header className="site-header">
        <Brand href="#home" />
        <DesktopNavigation />
        <MobileNavigation />
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" /> THE JOURNEY IS YOURS
          </div>
          <h1>
            Go somewhere
            <br />
            good <span>today.</span>
          </h1>
          <p className="hero-description">
            A little less planning. A lot more looking out the window. Find your next train journey,
            all in one place.
          </p>
          <div className="hero-note">
            <span className="note-icon">
              <Sparkles size={18} />
            </span>
            <span>
              Good journeys start with a<br />
              <strong>simple plan.</strong>
            </span>
          </div>
          <a className="text-link" href="#search">
            Plan your journey <ArrowDown size={15} />
          </a>
        </div>
        <a
          className="hero-photo-credit"
          href="https://unsplash.com/photos/a-train-station-with-a-train-on-the-tracks-sCjuBdsDtjQ"
          target="_blank"
          rel="noreferrer"
        >
          Photo by David Sam on Unsplash
        </a>
      </section>

      <section className="search-wrap" id="search" aria-labelledby="search-title">
        <div className="search-heading">
          <div>
            <span className="section-kicker">READY WHEN YOU ARE</span>
            <h2 id="search-title">Where to next?</h2>
          </div>
          <span className="search-sparkle">
            <Sparkles size={20} />
          </span>
        </div>
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-field"><StationSelect name="fromStation" label="FROM" placeholder="Starting station" value={fromStation} text={fromText} onChange={(station, text) => { setFromStation(station); setFromText(text); }} /></div>
          <button
            className="swap-button"
            type="button"
            aria-label="Swap stations"
            onClick={(event) => {
              const form = event.currentTarget.form;
              if (!form) return;
              setFromStation(toStation);
              setToStation(fromStation);
              setFromText(toText);
              setToText(fromText);
              toast('success', 'Starting point and destination swapped.');
            }}
          >
            <span>⇄</span>
          </button>
          <div className="search-field"><StationSelect name="toStation" label="TO" placeholder="Your destination" value={toStation} text={toText} onChange={(station, text) => { setToStation(station); setToText(text); }} /></div>
          <label className="search-field date-field">
            <CalendarDays className="field-icon" size={17} />
            <span className="field-content">
              <span className="field-label">WHEN</span>
              <Input name="date" type="date" aria-label="Journey date" />
            </span>
          </label>
          <div className="search-field passenger-field">
            <Users className="field-icon" size={18} />
            <span className="field-content">
              <span className="field-label">TRAVELLERS</span>
              <Select name="passengers" defaultValue="1">
                <SelectTrigger aria-label="Number of travellers">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 passenger</SelectItem>
                  <SelectItem value="2">2 passengers</SelectItem>
                  <SelectItem value="3">3 passengers</SelectItem>
                  <SelectItem value="4">4 passengers</SelectItem>
                </SelectContent>
              </Select>
            </span>
          </div>
          <Button className="search-button" variant="green" type="submit">
            Find a train <ArrowUpRight size={16} />
          </Button>
        </form>
        <div className="search-foot">
          <span>
            <Sparkles size={13} /> &nbsp;A little planning goes a long way.
          </span>
          <span className="form-message" aria-live="polite">
            {message}
          </span>
          <span>Only verified journey information is shown.</span>
        </div>
      </section>

      <section className="active-trains-section" id="active-trains" aria-labelledby="active-trains-title">
        <div className="active-trains-heading">
          <div>
            <span className="section-kicker">AVAILABLE SERVICES</span>
            <h2 id="active-trains-title">Active trains</h2>
          </div>
          <span>{activeTrainsLoading ? 'Loading trains...' : `${activeTrains.length} active ${activeTrains.length === 1 ? 'train' : 'trains'}`}</span>
        </div>
        {activeTrainsLoading ? (
          <div className="active-trains-grid" aria-live="polite">
            {[1, 2, 3].map((item) => <article className="active-train-card active-train-card-loading" key={item} />)}
          </div>
        ) : activeTrainsUnavailable ? (
          <div className="active-trains-empty">The active train service is temporarily unavailable.</div>
        ) : activeTrains.length === 0 ? (
          <div className="active-trains-empty">No active trains are available right now.</div>
        ) : (
          <>
            <div className="active-trains-grid" id="active-trains-list">
              {visibleActiveTrains.map((train) => (
                <article className="active-train-card" key={train.id ?? train._id}>
                  <span className="active-train-icon"><TrainFront size={18} /></span>
                  <div>
                    <strong>{train.name}</strong>
                    <small>Train {train.number}</small>
                  </div>
                  <span className="active-train-type">{formatTrainType(train.type)}</span>
                </article>
              ))}
            </div>
            {activeTrains.length > 6 && (
              <button
                className="active-trains-toggle"
                type="button"
                aria-controls="active-trains-list"
                aria-expanded={showAllActiveTrains}
                onClick={() => setShowAllActiveTrains((showAll) => !showAll)}
              >
                {showAllActiveTrains ? 'Show fewer trains' : 'Show more trains'}
              </button>
            )}
          </>
        )}
      </section>

      <section className="features-section" id="how-it-works">
        <div className="section-top">
          <div>
            <span className="section-kicker">THE GOOD PART STARTS HERE</span>
            <h2>
              Travel, made
              <br />a little <em>lighter.</em>
            </h2>
          </div>
          <p>
            From the first search to the final stop, we make it easier to focus on the part that
            matters: the journey.
          </p>
        </div>
        <div className="feature-grid">
          {features.map((feature, index) => (
            <article className="feature-card" key={feature.title}>
              <div className={`feature-icon feature-icon-${index + 1}`}>{feature.icon}</div>
              <span className="feature-number">0{index + 1}</span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
              <a href="#search" aria-label={`Learn more about ${feature.title}`}>
                ↗
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="steps-section">
        <div className="steps-heading">
          <span className="section-kicker">THREE LITTLE STEPS</span>
          <h2>
            And you’re <em>on your way.</em>
          </h2>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <div className="step-rule" />
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="site-footer" id="help">
        <div className="footer-main">
          <Brand href="#home" className="footer-brand" />
          <p>
            Take the scenic route.
            <br />
            We’ll help you get there.
          </p>
          <a className="footer-contact" href="#help">
            Need a hand? Visit our help center ↗
          </a>
        </div>
        <div className="footer-links">
          <div>
            <span>EXPLORE</span>
            <a href="#search">Find a train</a>
            <a href="#how-it-works">How it works</a>
            <a href="/my-bookings">My bookings</a>
          </div>
          <div>
            <span>THE DETAILS</span>
            <a href="#help">Help center</a>
            <a href="#help">Privacy</a>
            <a href="#help">Terms</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Railway. Made for the journey.</span>
          <span>
            YOUR JOURNEY, YOUR WAY <b>✳</b>
          </span>
        </div>
      </footer>
    </main>
  );
}

