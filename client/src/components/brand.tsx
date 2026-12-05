import Link from 'next/link';
import Image from 'next/image';

type BrandProps = {
  href?: string;
  className?: string;
};

export function Brand({ href = '/', className = '' }: BrandProps) {
  return (
    <Link className={`brand ${className}`.trim()} href={href} aria-label="Railway home">
      <span className="brand-mark" aria-hidden="true">
        <Image src="/icon.svg" width={36} height={36} alt="" />
      </span>
      <span className="brand-name"><span className="brand-blue">rail</span><span className="brand-orange">way.</span></span>
    </Link>
  );
}
