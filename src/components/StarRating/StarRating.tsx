// components/StarRating.tsx
import React from 'react'

interface StarRatingProps {
  rating: number // Điểm đánh giá (ví dụ: 0 đến 5)
}

const StarRating: React.FC<StarRatingProps> = ({ rating }) => {
  return (
    <div className="flex items-center gap-1">
      {/* Mảng 5 phần tử đại diện cho 5 ngôi sao */}
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const starValue = starIndex

        // Tính toán tỷ lệ phần trăm đánh giá của ngôi sao này (0-1)
        // Ví dụ: rating = 4.5
        // starIndex=4 -> fillPercentage = min(max(4.5-3, 0), 1) = 1
        // starIndex=5 -> fillPercentage = min(max(4.5-4, 0), 1) = 0.5
        // starIndex=6 -> fillPercentage = min(max(4.5-5, 0), 1) = 0
        const fillPercentage = Math.min(
          Math.max(rating - (starValue - 1), 0),
          1,
        )

        return (
          <div key={starIndex} className="relative w-4 h-4">
            {/* 1. NGÔI SAO DƯỚI CÙNG (CHỈ CÓ VIỀN MÀU XÁM) */}
            {/* SVG này đảm bảo hình dạng ngôi sao luôn hiện diện đầy đủ */}
            <svg
              className="w-full h-full text-gray-200"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              {/* Tọa độ SVG hình ngôi sao */}
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>

            {/* 2. NGÔI SAO TRÊN CÙNG (MÀU VÀNG) */}
            {/* SỬ DỤNG CLIP-PATH ĐỂ CHỈ HIỂN THỊ MỘT PHẦN */}
            <svg
              className="absolute inset-0 w-full h-full text-yellow-400 z-10"
              fill="currentColor"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              style={{
                // clip-path: inset(0 percentage 0 0)
                // Che khuất (percentage) phần bên phải
                // Ví dụ: fillPercentage = 0.5 -> inset(0 50% 0 0) -> chỉ hiện nửa bên trái
                clipPath: `inset(0 ${100 - fillPercentage * 100}% 0 0)`,
              }}
              viewBox="0 0 24 24"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
        )
      })}
    </div>
  )
}

export default StarRating
