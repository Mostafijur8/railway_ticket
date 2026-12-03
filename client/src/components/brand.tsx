import Link from 'next/link';

type BrandProps = {
  href?: string;
  className?: string;
};

export function Brand({ href = '/', className = '' }: BrandProps) {
  return (
    <Link className={`brand ${className}`.trim()} href={href} aria-label="Railway home">
      <span className="brand-mark" aria-hidden="true">
        <img src="/icon.svg" width="36" height="36" alt="" />
      </span>
      <span className="brand-name">railway<span>.</span></span>
    </Link>
  );
}
