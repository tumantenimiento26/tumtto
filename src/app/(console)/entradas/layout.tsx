import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Entradas y salidas' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
