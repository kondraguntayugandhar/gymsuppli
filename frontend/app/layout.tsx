import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/app/globals.css';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'GymSuppli — Pure Micronized Creatine, Omega-3 Fish Oil & Premium Nutrition',
  description: 'Shop pharmaceutical-grade Creatine Monohydrate, Triple Strength Fish Oil, and Isolate Whey Protein. Fast shipping, 100% HPLC lab tested formulas.',
  keywords: ['creatine monohydrate', 'fish oil', 'omega 3', 'whey protein isolate', 'pre workout', 'electrolytes', 'gym supplements'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.variable} font-sans bg-background text-text-primary antialiased min-h-screen flex flex-col selection:bg-brand-primary selection:text-surface`}>
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
