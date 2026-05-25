import ProductDropdown from '@/components/DropdownMenu/ProductDropdown'
import RoomMegaMenu from '@/components/DropdownMenu/RoomMegaMenu'
import HeaderClient from './HeaderClient'

export default function Header() {
  return (
    <HeaderClient
      desktopProductDropdown={<ProductDropdown />}
      desktopRoomDropdown={<RoomMegaMenu />}
    />
  )
}
