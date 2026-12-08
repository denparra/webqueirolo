import type { ReactNode } from 'react'

interface PageHeaderProps {
    title: string
    description: string
    children?: ReactNode
}

/** Shared header for the public content pages. */
export function PageHeader({ title, description, children }: PageHeaderProps) {
    return (
        <header className="relative overflow-hidden border-b border-gray-200 bg-studio">
            <div aria-hidden="true" className="slant absolute inset-y-0 -right-16 hidden w-72 bg-primary-500 md:block" />
            <div aria-hidden="true" className="slant absolute inset-y-0 right-48 hidden w-24 bg-gray-900 lg:block" />
            <div className="container relative mx-auto px-4 py-10 lg:py-14">
                <h1 className="display max-w-2xl text-4xl text-gray-900 lg:text-6xl">{title}</h1>
                <p className="mt-4 max-w-xl text-lg text-gray-600">{description}</p>
                {children}
            </div>
        </header>
    )
}
