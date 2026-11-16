import React from 'react';
import type { Metadata } from 'next';
import { natalConfig } from '@/data/natal-config';
import { PanitiaLinkGenerator } from '~features/committee';

export const metadata: Metadata = {
  title: `Portal Panitia — ${natalConfig.site.appName}`,
  description:
    'Portal internal Panitia Natal Naposobulung HKBP untuk membuat dan membagikan link undangan personal.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function PanitiaPage(): React.JSX.Element {
  return (
    <PanitiaLinkGenerator
      site={natalConfig.site}
      event={natalConfig.event}
    />
  );
}
