'use client';
import { ReactNode } from 'react';
import { BookPreset, useModals } from './ModalContext';

/** Opens the booking form from any page, with what that page is about already filled in. */
export default function BookButton({ preset, className = 'btn btn-primary btn-lg', children = 'Book now' }: { preset?: BookPreset; className?: string; children?: ReactNode }) {
  const { openBook } = useModals();
  return <button type="button" onClick={() => openBook(preset)} className={className}>{children}</button>;
}
