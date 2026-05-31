import { HeroSection } from '@/components/Hero'
import ProductList from '@/components/ProductList/ProductList'
import FeaturesBar from '@/components/FeaturesBar/FeaturesBar'
import FeatureCollections from '@/components/FeatureCollections/FeatureCollections'
import RoomInspiration from '@/components/RoomInspiration/RoomInspiration'
import Tips from '@/components/Tips/Tips'
import ShareSetup from '@/components/ShareSetup/ShareSetup'
import { homeLayoutModel } from '@/services/models/homeLayoutModel'
import { HomeLayoutConfig, HomeSectionKey } from '@/types'

export const revalidate = 21600

const DEFAULT_CONFIG: Pick<
  HomeLayoutConfig,
  | 'product_categories'
  | 'product_room_type'
  | 'product_sort'
  | 'product_source'
  | 'product_ids'
  | 'product_items'
  | 'product_groups'
  | 'product_title'
  | 'sections'
> = {
  product_categories: ['sofa', 'table', 'bed'],
  product_groups: [],
  product_ids: [],
  product_room_type: null,
  product_sort: 'default',
  product_source: 'selected_categories',
  product_title: 'Our Products',
  sections: [
    { key: 'features', label: 'Features bar', order: 1, visible: true },
    {
      key: 'collections',
      label: 'Feature collections',
      order: 2,
      visible: true,
    },
    { key: 'products', label: 'Product list', order: 3, visible: true },
    { key: 'inspiration', label: 'Room inspiration', order: 4, visible: true },
    { key: 'tips', label: 'Tips & Tricks', order: 5, visible: true },
    { key: 'share', label: 'Share setup', order: 6, visible: true },
  ],
}

async function getHomeConfig() {
  const [config] = await homeLayoutModel.getConfig()
  return config || DEFAULT_CONFIG
}

export default async function Home() {
  const config = await getHomeConfig()
  const sections = [...config.sections].sort((a, b) => a.order - b.order)

  const renderSection = (key: HomeSectionKey) => {
    switch (key) {
      case 'features':
        return <FeaturesBar key={key} />
      case 'collections':
        return <FeatureCollections key={key} />
      case 'products':
        if (config.product_groups?.length) {
          return (
            <ProductList
              key={key}
              categories={config.product_categories}
              groups={config.product_groups}
              productRoomType={config.product_room_type}
              productSort={config.product_sort}
              productSource={config.product_source}
              title="Our Products"
            />
          )
        }

        return (
          <ProductList
            key={key}
            categories={config.product_categories}
            productRoomType={config.product_room_type}
            productSort={config.product_sort}
            productSource={config.product_source}
            products={config.product_items}
            title={config.product_title}
          />
        )
      case 'inspiration':
        return <RoomInspiration key={key} />
      case 'tips':
        return <Tips key={key} />
      case 'share':
        return <ShareSetup key={key} />
      default:
        return null
    }
  }

  return (
    <>
      <HeroSection />
      {sections
        .filter((section) => section.visible)
        .map((section) => renderSection(section.key))}
    </>
  )
}
