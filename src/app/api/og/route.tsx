import { ImageResponse } from 'next/server';
import { natalConfig } from '@/data/natal-config';
import { sanitizeGuestName } from '@/lib/formatters';

export const runtime = 'edge';

/**
 * Generates a festive crimson-and-navy 1200x630 OpenGraph invitation preview card for WhatsApp sharing.
 */
export async function GET(request: Request): Promise<ImageResponse> {
  const { searchParams } = new URL(request.url);
  const guestName = sanitizeGuestName(searchParams.get('to'));

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background:
            'linear-gradient(135deg, #09122C 0%, #1E3A8A 50%, #52101D 100%)',
          color: '#FFFBEB',
          padding: '54px 62px',
          fontFamily: 'Georgia, serif',
          border: '10px solid rgba(245, 158, 11, 0.35)',
        }}
      >
        {/* Top Church Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid rgba(253, 230, 138, 0.35)',
            paddingBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: '20px',
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: '#FCD34D',
              }}
            >
              SYALOM • HORAS • SELAMAT NATAL
            </span>
            <span
              style={{
                fontSize: '26px',
                fontWeight: 700,
                color: '#FFFFFF',
                marginTop: '6px',
              }}
            >
              {natalConfig.site.churchName}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '999px',
              border: '2px solid #F59E0B',
              backgroundColor: 'rgba(127, 29, 29, 0.55)',
              padding: '10px 24px',
              fontSize: '20px',
              fontWeight: 700,
              color: '#FDE68A',
            }}
          >
            UNDANGAN RESMI RNHKBP
          </div>
        </div>

        {/* Main Center Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: '14px',
            marginBottom: '14px',
          }}
        >
          <span
            style={{
              fontSize: '45px',
              fontWeight: 800,
              lineHeight: 1.2,
              color: '#FEF3C7',
            }}
          >
            {natalConfig.event.coverTitle}
          </span>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: '26px',
              borderRadius: '20px',
              border: '2px solid rgba(253, 230, 138, 0.5)',
              backgroundColor: 'rgba(9, 18, 44, 0.65)',
              padding: '22px 28px',
            }}
          >
            <span
              style={{
                fontSize: '20px',
                color: '#FCD34D',
                letterSpacing: '0.08em',
              }}
            >
              Kepada Yth. Bapak / Ibu / Saudara/i:
            </span>
            <span
              style={{
                fontSize: '36px',
                fontWeight: 800,
                color: '#FFFFFF',
                marginTop: '6px',
              }}
            >
              {guestName ?? 'Bapak / Ibu / Saudara/i Terkasih'}
            </span>
          </div>
        </div>

        {/* Footer Event Details */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '22px',
            color: '#FDE68A',
            borderTop: '2px solid rgba(253, 230, 138, 0.25)',
            paddingTop: '18px',
          }}
        >
          <span>
            {natalConfig.event.dayDateDisplay} • {natalConfig.event.timeDisplay}
          </span>
          <span style={{ color: '#FFFFFF', fontWeight: 700 }}>
            {natalConfig.event.themeReference}
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
