import type { ReactNode } from 'react'

interface PageHeaderProps {
    title: string
    description: string
    children?: ReactNode
}

/** Shared header for the public content pages. */
export function PageHeader({ title, description, children }: PageHeaderProps) {
    return (
        <header className="border-b border-gray-200 bg-studio">
            <div className="container mx-auto px-4 py-10 lg:py-14">
                <h1 className="display max-w-3xl text-4xl text-gray-900 lg:text-6xl">{title}</h1>
                <div aria-hidden="true" className="slant mt-4 h-1.5 w-12 bg-primary-500" />
                <p className="mt-4 max-w-xl text-lg text-gray-600">{description}</p>
                {children}
            </div>
        </header>
    )
}
