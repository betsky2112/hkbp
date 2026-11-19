import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { natalConfig } from '@/data/natal-config';
import {
  PANITIA_SESSION_COOKIE_NAME,
  verifyPanitiaSessionToken,
} from '@/lib/panitia-auth';
import { PanitiaLinkGenerator } from '~features/committee';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Portal Panitia — ${natalConfig.site.appName}`,
  description:
    'Portal internal Panitia Natal Naposobulung HKBP untuk membuat dan membagikan link undangan personal.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PanitiaPage(): Promise<React.JSX.Element> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PANITIA_SESSION_COOKIE_NAME)?.value;
  const initialAuthorized = Boolean(verifyPanitiaSessionToken(token));

  return (
    <PanitiaLinkGenerator
      site={natalConfig.site}
      event={natalConfig.event}
      initialAuthorized={initialAuthorized}
    />
  );
}
