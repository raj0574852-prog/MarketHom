import { Metadata } from 'next';
import { CANONICAL_SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Contact Us | EducationHom',
  description: 'Get in touch with EducationHom for a free digital marketing consultation and audit. Call +91 8824896910.',
  keywords: [
    'contact EducationHom',
    'free SEO audit',
    'digital marketing consultation',
    'hire SEO agency',
    'EducationHom contact',
  ],
  publisher: 'EducationHom',
  alternates: {
    canonical: `${CANONICAL_SITE_URL}/contact`,
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
