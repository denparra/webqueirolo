import { HeroSection } from '@/components/home/HeroSection'
import { CategoriesSection } from '@/components/home/CategoriesSection'
import { FeaturedVehiclesSection } from '@/components/home/FeaturedVehiclesSection'
import { HeritageSection } from '@/components/home/HeritageSection'
import { HomeClosingSection } from '@/components/home/HomeClosingSection'
import siteConfig from '@/config'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <HeroSection />
      <CategoriesSection />
      <FeaturedVehiclesSection />
      <HeritageSection />

      <HomeClosingSection />
    </div>
  )
}
