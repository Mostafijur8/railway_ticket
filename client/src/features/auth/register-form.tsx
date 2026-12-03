'use client';

import { FormEvent, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { AuthApiError, getFieldError, submitAuth } from './api';
import { useToast } from '@/components/toast-provider';

type FieldName = 'fullName' | 'email' | 'phone' | 'password' | 'confirmPassword';

type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;
const LETTER_PATTERN = /\p{L}/u;
const FIELD_ORDER: FieldName[] = ['fullName', 'email', 'phone', 'password', 'confirmPassword'];

export function RegisterForm() {
  const router = useRouter();
  const toast = useToast();
  const fullNameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<Record<FieldName, string>>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const password = values.password;
  const hasLength = password.length >= 8;
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const requiredPasswordMet = hasLength && hasMixedCase && hasNumber;

  const passwordRules = [
    { label: 'At least 8 characters', met: hasLength, optional: false },
    { label: 'Upper and lowercase letters', met: hasMixedCase, optional: false },
    { label: 'At least one number', met: hasNumber, optional: false },
    { label: 'A symbol for extra strength', met: hasSymbol, optional: true },
  ];

  const strengthScore = requiredPasswordMet ? (hasSymbol ? 4 : 3) : [hasLength, hasMixedCase, hasNumber].filter(Boolean).length;
  const strengthLabels = ['Add a password', 'Keep going', 'Getting there', 'Good', 'Strong'];
  const strengthLabel = strengthLabels[strengthScore];

  function updateValue(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
    if (field === 'password' && errors.confirmPassword) {
      setErrors((current) => ({ ...current, confirmPassword: undefined }));
    }
    if (notice) setNotice('');
  }

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {};
    const fullName = values.fullName.trim();
    const email = values.email.trim();
    const phone = values.phone.replace(/[\s()-]/g, '');

    if (!fullName) {
      nextErrors.fullName = 'Tell us your full name.';
    } else if (fullName.length < 2) {
      nextErrors.fullName = 'Your name needs at least two characters.';
    } else if (!LETTER_PATTERN.test(fullName)) {
      nextErrors.fullName = 'Please use letters in your name.';
    }

    if (!email) {
      nextErrors.email = 'Enter the email address you want to use.';
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'That email address doesn’t look quite right.';
    }

    if (!phone) {
      nextErrors.phone = 'Add a mobile number so we can reach you.';
    } else if (!PHONE_PATTERN.test(phone)) {
      nextErrors.phone = 'Use a Bangladeshi mobile number, like 01712 345678.';
    }

    if (!password) {
      nextErrors.password = 'Create a password for your account.';
    } else if (!hasLength) {
      nextErrors.password = 'Use at least 8 characters.';
    } else if (!hasMixedCase) {
      nextErrors.password = 'Include both uppercase and lowercase letters.';
    } else if (!hasNumber) {
      nextErrors.password = 'Add at least one number.';
    }

    if (!values.confirmPassword) {
      nextErrors.confirmPassword = 'Repeat your password to confirm it.';
    } else if (values.confirmPassword !== password) {
      nextErrors.confirmPassword = 'Those passwords don’t match yet.';
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();

    setErrors(nextErrors);
    setNotice('');

    const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);

    if (firstInvalidField) {
      const fieldRefs = {
        fullName: fullNameRef,
        email: emailRef,
        phone: phoneRef,
        password: passwordRef,
        confirmPassword: confirmPasswordRef,
      };

      fieldRefs[firstInvalidField].current?.focus();
      toast('error', nextErrors[firstInvalidField] ?? 'Please check the highlighted fields.');
      return;
    }

    setPending(true);
    try {
      await submitAuth('register', {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone,
        password: values.password,
      });
      toast('success', 'Your account was created successfully.');
      router.push('/profile');
    } catch (error) {
      const apiError = error instanceof AuthApiError ? error : new AuthApiError('Could not create your account. Please try again.');
      const serverErrors: FieldErrors = {};
      for (const field of FIELD_ORDER.slice(0, 4)) {
        const message = getFieldError(apiError, field);
        if (message) serverErrors[field] = message;
      }
      if (Object.keys(serverErrors).length) {
        setErrors((current) => ({ ...current, ...serverErrors }));
        setNotice('');
        toast('error', Object.values(serverErrors).find(Boolean) ?? 'Please check your details.');
      } else if (apiError.code === 'DUPLICATE_RESOURCE') {
        setErrors((current) => ({ ...current, email: 'An account already uses this email or mobile number.' }));
        setNotice('');
        toast('error', 'An account already uses this email or mobile number.');
      } else {
        setNotice(apiError.message);
        toast('error', apiError.message);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="auth-form-head">
        <span className="auth-kicker">
          <Sparkles size={12} />
          JOIN RAILWAY
        </span>
        <h1 id="register-title">
          Make room
          <br />
          for the <em>journey.</em>
        </h1>
        <p>One account for every search, booking, and quiet window seat along the way.</p>
      </div>

      <form
        className="auth-form auth-register-form"
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby="register-title"
      >
        <div className={`auth-field ${errors.fullName ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={fullNameId}>FULL NAME</label>
          <div className="auth-input-wrap">
            <UserRound size={17} aria-hidden="true" />
            <input
              ref={fullNameRef}
              className="auth-input"
              id={fullNameId}
              name="fullName"
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              value={values.fullName}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? `${fullNameId}-error` : undefined}
              onChange={(event) => updateValue('fullName', event.target.value)}
            />
          </div>
          {errors.fullName && (
            <p className="auth-field-error" id={`${fullNameId}-error`} role="alert">
              {errors.fullName}
            </p>
          )}
        </div>

        <div className={`auth-field ${errors.email ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={emailId}>EMAIL ADDRESS</label>
          <div className="auth-input-wrap">
            <Mail size={17} aria-hidden="true" />
            <input
              ref={emailRef}
              className="auth-input"
              id={emailId}
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={values.email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${emailId}-error` : undefined}
              onChange={(event) => updateValue('email', event.target.value)}
            />
          </div>
          {errors.email && (
            <p className="auth-field-error" id={`${emailId}-error`} role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className={`auth-field ${errors.phone ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={phoneId}>MOBILE NUMBER</label>
          <div className="auth-input-wrap">
            <Phone size={17} aria-hidden="true" />
            <input
              ref={phoneRef}
              className="auth-input"
              id={phoneId}
              name="phone"
              type="tel"
              inputMode="tel"
              placeholder="01XXX XXXXXX"
              autoComplete="tel"
              value={values.phone}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? `${phoneId}-error` : undefined}
              onChange={(event) => updateValue('phone', event.target.value)}
            />
          </div>
          {errors.phone && (
            <p className="auth-field-error" id={`${phoneId}-error`} role="alert">
              {errors.phone}
            </p>
          )}
        </div>

        <div className={`auth-field ${errors.password ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={passwordId}>PASSWORD</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} aria-hidden="true" />
            <input
              ref={passwordRef}
              className="auth-input"
              id={passwordId}
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              autoComplete="new-password"
              value={values.password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? `${passwordId}-error ${passwordId}-help` : `${passwordId}-help`
              }
              onChange={(event) => updateValue('password', event.target.value)}
            />
            <button
              className="auth-password-toggle"
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <div className="auth-strength" id={`${passwordId}-help`}>
            <div className="auth-strength-head">
              <span>Password strength</span>
              <strong data-score={strengthScore} aria-live="polite">{strengthLabel}</strong>
            </div>
            <div className="auth-strength-bars" aria-hidden="true">
              {[0, 1, 2, 3].map((bar) => (
                <span
                  className={bar < strengthScore ? 'is-on' : ''}
                  data-score={strengthScore}
                  key={bar}
                />
              ))}
            </div>
            <ul className="auth-password-rules">
              {passwordRules.map((rule) => (
                <li className={rule.met ? 'is-met' : ''} key={rule.label}>
                  {rule.met ? <Check size={11} aria-hidden="true" /> : <X size={11} aria-hidden="true" />}
                  {rule.label}
                  {rule.optional && <em>(optional)</em>}
                </li>
              ))}
            </ul>
          </div>

          {errors.password && (
            <p className="auth-field-error" id={`${passwordId}-error`} role="alert">
              {errors.password}
            </p>
          )}
        </div>

        <div className={`auth-field ${errors.confirmPassword ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={confirmPasswordId}>CONFIRM PASSWORD</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} aria-hidden="true" />
            <input
              ref={confirmPasswordRef}
              className="auth-input"
              id={confirmPasswordId}
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Repeat your password"
              autoComplete="new-password"
              value={values.confirmPassword}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? `${confirmPasswordId}-error` : undefined}
              onChange={(event) => updateValue('confirmPassword', event.target.value)}
            />
            <button
              className="auth-password-toggle"
              type="button"
              aria-label={showConfirmPassword ? 'Hide confirmed password' : 'Show confirmed password'}
              aria-pressed={showConfirmPassword}
              onClick={() => setShowConfirmPassword((visible) => !visible)}
            >
              {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="auth-field-error" id={`${confirmPasswordId}-error`} role="alert">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        <p className="auth-terms">
          By creating an account, you agree to our <Link href="/#help">Terms</Link> and{' '}
          <Link href="/#help">Privacy Policy</Link>.
        </p>

        <button className="auth-submit" type="submit" disabled={pending}>
          <span>{pending ? 'Creating your account' : 'Create my account'}</span>
          {pending ? (
            <span className="auth-submit-icon">
              <LoaderCircle className="auth-spinner" size={17} aria-hidden="true" />
            </span>
          ) : (
            <span className="auth-submit-icon">
              <ArrowRight size={17} aria-hidden="true" />
            </span>
          )}
        </button>

        {notice && (
          <div className="auth-notice" role="status">
            <Sparkles size={14} aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}
      </form>

      <p className="auth-switch">
        Already have an account?
        <Link href="/login">
          Sign in <ArrowUpRight size={12} />
        </Link>
      </p>

      <div className="auth-assurance">
        <ShieldCheck size={14} aria-hidden="true" />
        <span>
          Your password is sent to the account service over the app connection and stored only as
          a one-way hash. Railway will never ask for your payment PIN.
        </span>
      </div>
    </>
  );
}
