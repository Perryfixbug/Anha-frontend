import { HeroSection } from '@/components/Hero'
import ProductList from '@/components/ProductList/ProductList'
import FeaturesBar from '@/components/FeaturesBar/FeaturesBar'
import FeatureCollections from '@/components/FeatureCollections/FeatureCollections'
import RoomInspiration from '@/components/RoomInspiration/RoomInspiration'
import Tips from '@/components/Tips/Tips'
import ShareSetup from '@/components/ShareSetup/ShareSetup'

const DISPLAY_CATEGORIES = ['sofa', 'table', 'bed']

export default async function Home() {
  return (
    <main>
      <HeroSection />
      <FeaturesBar />
      <FeatureCollections />
      <ProductList categories={DISPLAY_CATEGORIES} title="Our Products" />

      <RoomInspiration />
      <Tips />
      <ShareSetup />
    </main>
  )
}
