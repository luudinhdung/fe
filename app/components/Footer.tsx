// app/components/Footer.tsx

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-24 pt-10">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* COLUMN 1 */}
        <div>
          <h3 className="text-gray-900 font-bold text-lg mb-4">
            Về chúng tôi
          </h3>

          <p className="text-sm text-gray-500 leading-relaxed">
            Chúng tôi cung cấp các sản phẩm thời trang chất lượng cao với giá tốt nhất.
            Cam kết mang lại trải nghiệm mua sắm tuyệt vời cho khách hàng.
          </p>
        </div>

        {/* COLUMN 2 */}
        <div>
          <h3 className="text-gray-900 font-bold text-lg mb-4">
            Hỗ trợ khách hàng
          </h3>

          <ul className="space-y-2 text-sm text-gray-600">
            <li className="hover:text-cyan-600 cursor-pointer">
              Chính sách đổi trả
            </li>

            <li className="hover:text-cyan-600 cursor-pointer">
              Chính sách bảo hành
            </li>

            <li className="hover:text-cyan-600 cursor-pointer">
              Hướng dẫn mua hàng
            </li>

            <li className="hover:text-cyan-600 cursor-pointer">
              Câu hỏi thường gặp
            </li>
          </ul>
        </div>

        {/* COLUMN 3 */}
        <div>
          <h3 className="text-gray-900 font-bold text-lg mb-4">
            Liên hệ
          </h3>

          <ul className="space-y-2 text-sm text-gray-600">
            <li>📍 Hà Nội, Việt Nam</li>
            <li>📞 0123 456 789</li>
            <li>📧 support@shop.com</li>
          </ul>
        </div>

        {/* COLUMN 4 */}
        <div>
          <h3 className="text-gray-900 font-bold text-lg mb-4">
            Bản đồ
          </h3>

          <div className="w-full h-[150px] rounded-xl overflow-hidden border border-gray-200">
            <iframe
              src="https://www.google.com/maps?q=Hanoi&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* BOTTOM */}
      <div className="border-t border-gray-200 text-center py-6 text-sm text-gray-500">
        © 2025 Shop của bạn. All rights reserved.
      </div>
    </footer>
  );
}