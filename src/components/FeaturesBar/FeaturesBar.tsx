import { Trophy, ShieldCheck, Truck, Headphones } from 'lucide-react'

export default function FeaturesBar() {
  return (
    /* Sử dụng cùng dải Gradient và tỷ lệ 68% như Hero để tạo sự đồng nhất */
    <section className="w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap justify-between items-center gap-10">
        {/* Item: High Quality */}
        <div className="flex items-center gap-4 group transition-transform hover:translate-y-[-2px]">
          <Trophy className="w-10 h-10 text-brand-dark stroke-[1.5px]" />
          <div>
            <h4 className="font-bold text-brand-dark text-lg leading-tight">
              High Quality
            </h4>
            <p className="text-sm text-brand-gray mt-1">
              crafted from top materials
            </p>
          </div>
        </div>

        {/* Item: Warranty Protection */}
        <div className="flex items-center gap-4 group transition-transform hover:translate-y-[-2px]">
          <ShieldCheck className="w-10 h-10 text-brand-dark stroke-[1.5px]" />
          <div>
            <h4 className="font-bold text-brand-dark text-lg leading-tight">
              Warranty Protection
            </h4>
            <p className="text-sm text-brand-gray mt-1">Over 2 years</p>
          </div>
        </div>

        {/* Item: Free Shipping */}
        <div className="flex items-center gap-4 group transition-transform hover:translate-y-[-2px]">
          <Truck className="w-10 h-10 text-brand-dark stroke-[1.5px]" />
          <div>
            <h4 className="font-bold text-brand-dark text-lg leading-tight">
              Free Shipping
            </h4>
            <p className="text-sm text-brand-gray mt-1">Order over 150 $</p>
          </div>
        </div>

        {/* Item: 24/7 Support */}
        <div className="flex items-center gap-4 group transition-transform hover:translate-y-[-2px]">
          <Headphones className="w-10 h-10 text-brand-dark stroke-[1.5px]" />
          <div>
            <h4 className="font-bold text-brand-dark text-lg leading-tight">
              24 / 7 Support
            </h4>
            <p className="text-sm text-brand-gray mt-1">Dedicated support</p>
          </div>
        </div>
      </div>
    </section>
  )
}
