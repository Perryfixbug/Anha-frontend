'use client'

const categories = [
  {
    name: 'Living Room',
    items: ['Sofas & Sectionals', 'Armchairs', 'Coffee Tables', 'TV Stands'],
  },
  {
    name: 'Bedroom',
    items: ['Beds', 'Nightstands', 'Dressers', 'Wardrobes'],
  },
  {
    name: 'Dining Room',
    items: ['Dining Tables', 'Dining Chairs'],
  },
  {
    name: 'Home Office',
    items: ['Desks', 'Office Chairs', 'Bookcases'],
  },
]

export default function ProductDropdown() {
  return (
    <div className="absolute top-full left-0 hidden group-hover:block pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
      {/* Khung hình chữ nhật lớn kết hợp 2 vùng */}
      <div className="flex bg-[#FDF4E8] shadow-lg border border-black/10 min-w-[500px] overflow-hidden rounded-sm">
        {/* CỘT TRÁI: Danh mục chính */}
        <div className="w-1/3 border-r border-black/5 py-2">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="group/sub px-6 py-3 hover:bg-[#F3E8DA] cursor-pointer transition-colors"
            >
              <span className="text-[14px] font-medium text-brand-dark group-hover/sub:font-bold">
                {cat.name}
              </span>

              {/* VÙNG PHẢI: Hiển thị nội dung tương ứng khi hover cột trái */}
              {/* Sử dụng absolute để đè lên vùng trống bên phải của container chính */}
              <div className="absolute top-0 right-0 w-2/3 h-full hidden group-hover/sub:block bg-[#FDF4E8] p-6 animate-in fade-in duration-150">
                <ul className="space-y-4">
                  {cat.items.map((item) => (
                    <li
                      key={item}
                      className="text-[14px] text-brand-dark hover:font-bold cursor-pointer transition-all"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* VÙNG TRỐNG MẶC ĐỊNH BÊN PHẢI (Khi chưa hover vào mục nào cụ thể) */}
        <div className="w-2/3 p-6 text-gray-400 text-[13px] italic">
          Select a category to view products
        </div>
      </div>
    </div>
  )
}
