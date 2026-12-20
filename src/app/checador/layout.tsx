import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Checador' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
