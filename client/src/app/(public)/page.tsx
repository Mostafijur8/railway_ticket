'use client';

import { FormEvent, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Compass,
  MapPin,
  Search,
  Sparkles,
  TicketCheck,
  TrainFront,
  Users,
  WalletCards,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DesktopNavigation } from '@/components/desktop-navigation';
import { MobileNavigation } from '@/components/mobile-navigation';
import { Input } from '@/components/ui/input';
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

export default function Home() {
  const [message, setMessage] = useState('');

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const from = String(form.get('from') ?? '').trim();
    const to = String(form.get('to') ?? '').trim();
    const date = String(form.get('date') ?? '');

    if (!from || !to) {
      setMessage('Please enter both your starting point and destination.');
    } else if (from.toLowerCase() === to.toLowerCase()) {
      setMessage('Choose two different stations for your journey.');
    } else if (!date) {
      setMessage('Choose a date for your journey.');
    } else {
      setMessage('Your search details are ready. Train search will be available soon.');
    }
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" /> A better way to plan your next journey{' '}
        <span className="announcement-arrow">↗</span>
      </div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Railway home">
          <span className="brand-mark" aria-hidden="true">
            <TrainFront size={19} strokeWidth={2.2} />
          </span>
          <span className="brand-name">
            railway<span>.</span>
          </span>
        </a>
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
        <div
          className="hero-art"
          aria-label="Illustration of a train passing through green countryside"
          role="img"
        >
          <div className="art-sun" />
          <div className="art-hill art-hill-back" />
          <div className="art-hill art-hill-front" />
          <div className="art-cloud cloud-one" />
          <div className="art-cloud cloud-two" />
          <div className="art-station">
            <span>RIVER VALLEY</span>
            <i />
          </div>
          <div className="train-scene">
            <div className="train-front">
              <div className="train-window" />
              <div className="train-light" />
            </div>
            <div className="train-car">
              <i />
              <i />
              <i />
            </div>
            <div className="train-car train-car-last">
              <i />
              <i />
              <i />
            </div>
            <div className="train-wheel wheel-one" />
            <div className="train-wheel wheel-two" />
            <div className="train-wheel wheel-three" />
            <div className="train-wheel wheel-four" />
          </div>
          <div className="track track-one" />
          <div className="track track-two" />
          <div className="art-caption">
            <span>01 / THE OPEN ROAD</span>
            <span>TAKE THE SCENIC ROUTE ↗</span>
          </div>
          <div className="art-stamp">
            TAKE
            <br />
            IT SLOW<span>✳</span>
          </div>
        </div>
        <div className="hero-index">
          01 <span>—</span> 04
        </div>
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
          <label className="search-field">
            <MapPin className="field-icon" size={18} />
            <span className="field-content">
              <span className="field-label">FROM</span>
              <Input
                name="from"
                placeholder="Starting station"
                autoComplete="off"
                aria-label="Starting station"
              />
            </span>
          </label>
          <button
            className="swap-button"
            type="button"
            aria-label="Swap stations"
            onClick={(event) => {
              const form = event.currentTarget.form;
              if (!form) return;
              const from = form.elements.namedItem('from') as HTMLInputElement;
              const to = form.elements.namedItem('to') as HTMLInputElement;
              [from.value, to.value] = [to.value, from.value];
            }}
          >
            <span>⇄</span>
          </button>
          <label className="search-field">
            <Compass className="field-icon destination-icon" size={18} />
            <span className="field-content">
              <span className="field-label">TO</span>
              <Input
                name="to"
                placeholder="Your destination"
                autoComplete="off"
                aria-label="Destination station"
              />
            </span>
          </label>
          <label className="search-field date-field">
            <CalendarDays className="field-icon" size={17} />
            <span className="field-content">
              <span className="field-label">WHEN</span>
              <Input name="date" type="date" aria-label="Journey date" required />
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
          <span>Flexible plans. Better days.</span>
        </div>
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
          <a className="brand footer-brand" href="#home">
            <span className="brand-mark" aria-hidden="true">
              <TrainFront size={19} strokeWidth={2.2} />
            </span>
            <span className="brand-name">
              railway<span>.</span>
            </span>
          </a>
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
