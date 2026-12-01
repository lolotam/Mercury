import clsx from 'clsx'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

interface ArrowLinkProps {
  href: string
  variant: 'primary' | 'ghost' | 'text'
  children: ReactNode
}

const variantClass: Record<ArrowLinkProps['variant'], string> = {
  primary: 'button button--primary',
  ghost: 'button button--ghost',
  text: 'text-link',
}

/** An internal link styled as a button or text link, with a trailing arrow that mirrors in right-to-left layouts. */
export function ArrowLink({ href, variant, children }: ArrowLinkProps) {
  return (
    <Link href={href} className={clsx(variantClass[variant])}>
      {children}
      <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
    </Link>
  )
}
