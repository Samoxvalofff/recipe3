import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Книга рецептов — Лаба 2 (Next.js)',
  description: 'CRUD-приложение на Next.js App Router, TypeScript и Zustand',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}