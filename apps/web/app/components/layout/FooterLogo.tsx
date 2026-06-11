'use client';

import Link from 'next/link';
import { useState } from 'react';

const LOGO_URL =
  'https://lh3.googleusercontent.com/9x66H6Vcr60VgrrNCO_JTdWZhxLJ9FNSSXTHNV1z3BkDdL6PF6lhZouDgYTz9hZ3-LDvVPaMWb7oWMBsZGm2mR9a97ZWbCCfQkMewIEj0JX1NbzU8vbX34XTFYb3sJ2OOZKoKM3b=w336-h80-no';

export default function FooterLogo() {
  const [failed, setFailed] = useState(false);

  return (
    <Link href="/" className="inline-block mb-4">
      {failed ? (
        <span
          className="font-black italic uppercase text-brand-green text-2xl tracking-tight"
          style={{ fontFamily: 'var(--font-be-vietnam-pro),sans-serif' }}
        >
          Remak<sup className="text-[10px] font-bold">®</sup>
        </span>
      ) : (
        <div className="relative w-36 h-10 md:w-44 md:h-12 flex items-center">
          <img
            src={LOGO_URL}
            alt="Remak Vietnam — tieuam.com"
            className="object-contain object-left w-full h-full"
            onError={() => setFailed(true)}
          />
        </div>
      )}
    </Link>
  );
}
