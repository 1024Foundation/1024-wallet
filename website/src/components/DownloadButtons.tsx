import { useEffect, useState } from 'react';

type OS = 'ios' | 'android' | 'other';

interface Labels {
  iosSmall: string;
  iosBig: string;
  androidSmall: string;
  androidBig: string;
}

interface Props {
  appStoreUrl?: string;
  playStoreUrl?: string;
  size?: 'md' | 'lg';
  labels: Labels;
}

function detectOS(): OS {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'other';
}

const AppleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M17.05 12.04c-.03-2.76 2.25-4.09 2.36-4.16-1.29-1.88-3.29-2.14-4-2.17-1.7-.17-3.32 1-4.19 1-.88 0-2.21-.98-3.63-.95-1.87.03-3.6 1.09-4.56 2.76-1.94 3.37-.5 8.34 1.4 11.07.93 1.34 2.04 2.84 3.49 2.79 1.41-.06 1.95-.91 3.66-.91 1.7 0 2.18.91 3.67.88 1.52-.02 2.48-1.36 3.41-2.71 1.07-1.55 1.51-3.05 1.54-3.13-.04-.01-2.95-1.13-2.98-4.47zM14.31 4.18c.77-.94 1.3-2.24 1.15-3.54-1.11.05-2.46.74-3.26 1.67-.72.83-1.36 2.16-1.19 3.43 1.24.1 2.51-.63 3.3-1.56z" />
  </svg>
);

const PlayIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3 2.5v19c0 .5.6.8 1 .5l13.5-9.5c.4-.3.4-.9 0-1.1L4 2c-.4-.3-1 0-1 .5z"
      fill="url(#playGrad)"
    />
    <defs>
      <linearGradient id="playGrad" x1="0" y1="0" x2="24" y2="24">
        <stop stopColor="#4cf8f0" />
        <stop offset="1" stopColor="#ff8127" />
      </linearGradient>
    </defs>
  </svg>
);

interface BtnProps {
  href: string;
  primary: boolean;
  icon: 'apple' | 'play';
  small: string;
  big: string;
  size: 'md' | 'lg';
}

function Btn({ href, primary, icon, small, big, size }: BtnProps) {
  const pad = size === 'lg' ? 'px-7 py-4' : 'px-6 py-3';

  const cls = primary
    ? `inline-flex items-center gap-3 ${pad} rounded-xl bg-white text-brand-dark hover:bg-white/90 transition shadow-lg shadow-white/5`
    : `inline-flex items-center gap-3 ${pad} rounded-xl border border-white/15 hover:bg-white/5 hover:border-white/25 transition`;

  return (
    <a href={href} className={cls}>
      {icon === 'apple' ? <AppleIcon /> : <PlayIcon />}
      <span className="text-left leading-tight">
        <span className="block text-[10px] opacity-70">{small}</span>
        <span className="block font-semibold">{big}</span>
      </span>
    </a>
  );
}

export default function DownloadButtons({
  appStoreUrl = '#',
  playStoreUrl = '#',
  size = 'md',
  labels,
}: Props) {
  const [os, setOs] = useState<OS>('other');

  useEffect(() => {
    setOs(detectOS());
  }, []);

  const iosBtn = (
    <Btn
      key="ios"
      href={appStoreUrl}
      primary={os !== 'android'}
      icon="apple"
      small={labels.iosSmall}
      big={labels.iosBig}
      size={size}
    />
  );
  const androidBtn = (
    <Btn
      key="android"
      href={playStoreUrl}
      primary={os === 'android'}
      icon="play"
      small={labels.androidSmall}
      big={labels.androidBig}
      size={size}
    />
  );

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
      {os === 'android' ? androidBtn : iosBtn}
      {os === 'android' ? iosBtn : androidBtn}
    </div>
  );
}
