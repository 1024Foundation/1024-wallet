/**
 * Central source of truth for all external URLs.
 *
 * Set `null` for links that are not yet available — components will hide
 * those entries or render them as "Coming Soon" automatically.
 *
 * To go live after the app is published:
 *   - set `appStore` and `playStore` to real URLs
 *   - add Twitter / Telegram / Discord handles if/when they exist
 */

export interface SiteConfig {
  github: string;

  appStore: string | null;
  playStore: string | null;

  twitter: string | null;
  telegram: string | null;
  discord: string | null;

  emails: {
    support: string;
    privacy: string;
    legal: string;
    security: string;
  };
}

export const site: SiteConfig = {
  github: 'https://github.com/1024Foundation/1024Wallet',

  appStore: null,
  playStore: null,

  twitter: null,
  telegram: null,
  discord: null,

  emails: {
    support: 'support@1024wallet.com',
    privacy: 'privacy@1024wallet.com',
    legal: 'legal@1024wallet.com',
    security: 'security@1024wallet.com',
  },
};

export const isAppLaunched = (): boolean =>
  Boolean(site.appStore && site.playStore);
