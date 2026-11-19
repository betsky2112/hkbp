import React from 'react';
import type { Metadata } from 'next';
import { natalConfig } from '@/data/natal-config';
import { getCandleCount } from '@/lib/candles-store';
import { sanitizeGuestName } from '@/lib/formatters';
import { getWishes } from '@/lib/wishes-store';
import { InvitationExperience } from '~features/invitation';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{
    to?: string | string[];
  }>;
}

/**
 * Generates dynamic OpenGraph & Twitter card metadata personalized to the `?to=` recipient
 * so WhatsApp chat link previews display the invited Naposobulung Pangaranto name.
 */
export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const guestName = sanitizeGuestName(resolvedSearchParams?.to);
  const title = guestName
    ? `Kepada Yth. ${guestName} — ${natalConfig.site.ogTitlePrefix}`
    : `${natalConfig.site.ogTitlePrefix} | ${natalConfig.site.churchName}`;

  const description = guestName
    ? `Kepada Yth. ${guestName} — ${natalConfig.site.ogDescription}`
    : natalConfig.site.ogDescription;

  const ogImageUrl = guestName
    ? `/api/og?to=${encodeURIComponent(guestName)}`
    : '/api/og';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'id_ID',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function HomePage({
  searchParams,
}: HomePageProps): Promise<React.JSX.Element> {
  const resolvedSearchParams = await searchParams;
  const guestName = sanitizeGuestName(resolvedSearchParams?.to);
  const [initialWishes, initialCandleCount] = await Promise.all([
    getWishes(),
    getCandleCount(),
  ]);

  return (
    <InvitationExperience
      config={natalConfig}
      guestName={guestName}
      initialWishes={initialWishes}
      initialCandleCount={initialCandleCount}
    />
  );
}
