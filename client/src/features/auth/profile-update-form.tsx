'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, LoaderCircle, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';

type ProfileUser = { id: string; name: string; email: string; phone: string; role: string; image?: string | null };

const PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;
const MAX_SOURCE_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_STORED_IMAGE_BYTES = 512 * 1024;

export function ProfileUpdateForm({ user }: { user: ProfileUser }) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [image, setImage] = useState(user.image ?? '');
  const [imageUrl, setImageUrl] = useState(user.image?.startsWith('data:image/') ? '' : user.image ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleImageFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');
    setMessage('');
    try {
      const dataUrl = await compressProfileImage(file);
      setImage(dataUrl);
      setImageUrl('');
    } catch (imageError) {
      setError(imageError instanceof Error ? imageError.message : 'The selected image could not be processed.');
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');

    const normalizedName = name.trim();
    const normalizedPhone = normalizePhone(phone);
    if (normalizedName.length < 2 || normalizedName.length > 50) {
      setError('Name must be between 2 and 50 characters.');
      return;
    }
    if (!PHONE_PATTERN.test(normalizedPhone)) {
      setError('Enter a valid Bangladesh mobile number.');
      return;
    }
    if (image && !image.startsWith('data:image/') && !isHttpImageUrl(image)) {
      setError('Enter a valid HTTP(S) image URL.');
      return;
    }

    setBusy(true);
    try {
      if (session?.user) {
        const { error: updateError } = await authClient.updateUser({
          name: normalizedName,
          phone: normalizedPhone,
          image: image || null,
        });
        if (updateError) throw new Error(updateError.message || 'Your profile could not be updated.');
      } else {
        const response = await fetch('/api/railway/auth/me', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: normalizedName, phone: normalizedPhone, image: image || null }),
        });
        const result = await response.json() as { data?: { user?: ProfileUser }; error?: { message?: string } };

        if (response.status === 401) {
          router.push('/login?next=%2Fprofile%2Fupdate');
          return;
        }
        if (!response.ok || !result.data?.user) {
          throw new Error(result.error?.message || 'Your profile could not be updated.');
        }
      }

      setName(normalizedName);
      setPhone(normalizedPhone);
      setMessage('Your profile has been updated.');
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'The profile service is unavailable.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="passenger-form-card saved-passenger-form profile-update-form" onSubmit={handleSubmit}>
      <span className="section-kicker">PERSONAL INFORMATION</span>
      <h2>Account details</h2>
      <p>Your email address is used to sign in and cannot be changed here.</p>
      <div className="profile-image-editor">
        <div className="profile-image-preview">
          {image ? <Image src={image} alt="Profile image preview" width={72} height={72} unoptimized /> : <span>{getInitials(name)}</span>}
        </div>
        <div className="profile-image-controls">
          <label>
            Image URL
            <Input type="url" autoComplete="url" placeholder="https://example.com/photo.jpg" value={imageUrl} onChange={(event) => {
              const value = event.target.value;
              setImageUrl(value);
              setImage(value);
            }} />
          </label>
          <label>
            Upload from device
            <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFileChange} />
          </label>
          <small>Local images are resized and stored with your MongoDB profile.</small>
          {image && <Button variant="ghost" type="button" onClick={() => { setImage(''); setImageUrl(''); }}><Trash2 size={14} /> Remove image</Button>}
        </div>
      </div>
      <label>
        Full name
        <Input required minLength={2} maxLength={50} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        Email address
        <Input type="email" autoComplete="email" value={user.email} readOnly />
      </label>
      <label>
        Mobile number
        <Input required type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
      </label>
      {error && <p className="app-form-error" role="alert">{error}</p>}
      {message && <p className="app-form-success" role="status">{message}</p>}
      <div className="profile-update-actions">
        <Button asChild variant="outline"><Link href="/profile"><ArrowLeft size={14} /> Back to profile</Link></Button>
        <Button variant="green" type="submit" disabled={busy || sessionPending}>
          {busy ? <><LoaderCircle className="is-spinning" size={15} /> Saving</> : <><Save size={15} /> Save changes</>}
        </Button>
      </div>
    </form>
  );
}

function isHttpImageUrl(value: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function normalizePhone(value: string): string {
  const compact = value.replace(/[\s()-]/g, '');
  if (compact.startsWith('+880')) return `0${compact.slice(4)}`;
  if (compact.startsWith('880')) return `0${compact.slice(3)}`;
  return compact;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? 'U'}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
}

async function compressProfileImage(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image.');
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new Error('Choose an image smaller than 10 MB.');
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    throw new Error('The selected image could not be processed.');
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('The selected image could not be processed.'));
    }, 'image/webp', 0.8);
  });
  if (blob.size > MAX_STORED_IMAGE_BYTES) {
    throw new Error('The processed image is too large. Choose a smaller image.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result)
      : reject(new Error('The selected image could not be processed.'));
    reader.onerror = () => reject(new Error('The selected image could not be read.'));
    reader.readAsDataURL(blob);
  });
}
