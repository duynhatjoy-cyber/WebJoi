const BRAND_EDITORIAL = {
  boutique: {
    id: 'boutique',
    name: 'JOI BOUTIQUE',
    tagline: 'Where Signature Joy Lives',
    heroLines: ['WHERE SIGNATURE', 'JOY LIVES'],
    heroImg: '/assets/images/brand-boutique.jpg',
    paragraphs: {
      vi: [
        [
          { bold: 'Joi Boutique' },
          ' là không gian nơi tinh thần và dấu ấn đặc trưng của ',
          { bold: 'Joi Hospitality' },
          ' được thể hiện rõ nét nhất.'
        ],
        [
          'Đây không chỉ là một nơi lưu trú, mà là một trải nghiệm được thiết kế dành cho những ai tìm kiếm sự tinh tế, riêng biệt và cảm xúc trong từng khoảnh khắc nghỉ ngơi.'
        ],
        [
          'Tại ',
          { bold: 'Joi Boutique' },
          ', mọi chi tiết đều được chọn lọc và chăm chút kỹ lưỡng: từ kiến trúc, nội thất, ánh sáng cho đến cách chúng tôi chào đón bạn. Mỗi không gian mang một câu chuyện riêng, nhưng cùng chia sẻ một tinh thần chung: ',
          { italic: 'sang trọng vừa đủ, ấm áp vừa chạm, và mang đậm dấu ấn Joi.' }
        ],
        [
          'Tại ',
          { bold: 'Joi Boutique' },
          ', dấu ấn không đến từ sự phô trương, mà từ cách mỗi trải nghiệm được tinh giản và cá nhân hóa vừa đủ cho từng vị khách. Bên cạnh không gian phòng riêng tư, ',
          { bold: 'Joi Boutique' },
          ' còn sở hữu những không gian chung được thiết kế độc đáo. Nơi bạn có thể thư giãn, làm việc, nấu nướng hay chăm sóc sinh hoạt hằng ngày một cách thoải mái và tự nhiên.'
        ],
        [
          'Là một phần của hệ sinh thái ',
          { bold: 'Joi Hospitality' },
          ', ',
          { bold: 'Joi Boutique' },
          ' đại diện cho lớp trải nghiệm tinh tế nhất, nơi Joi được thể hiện qua thẩm mỹ, cảm xúc và sự chỉn chu trong từng chi tiết.'
        ]
      ],
      en: [
        [
          { bold: 'Joi Boutique' },
          ' is where the spirit and signature identity of ',
          { bold: 'Joi Hospitality' },
          ' are expressed at their clearest.'
        ],
        [
          'More than a place to stay, it is an experience crafted for travelers seeking refinement, individuality, and emotion in every moment of rest.'
        ],
        [
          'At ',
          { bold: 'Joi Boutique' },
          ', every detail is curated with care — from architecture, interiors, and lighting to the way we welcome you. Each space tells its own story while sharing one spirit: ',
          { italic: 'understated luxury, gentle warmth, and unmistakably Joi.' }
        ]
      ]
    },
    branchIntro: {
      vi: ['Hiện tại, Joi có 3 chi nhánh ', { bold: 'Joi Boutique' }, ' tại Vũng Tàu:'],
      en: ['Currently, Joi operates 3 ', { bold: 'Joi Boutique' }, ' locations in Vung Tau:']
    },
    branches: [
      { label: 'Joi Boutique Bãi Trước – 04 Thống Nhất', area: 'bai-truoc', slug: 'joi-boutique-bai-truoc' },
      { label: 'Joi Boutique Bãi Sau – 69 Phó Đức Chính', area: 'bai-sau', slug: 'joi-boutique-bai-sau' },
      { label: 'Joi Boutique Seaview – 136 Hạ Long', area: 'bai-truoc', slug: 'joi-boutique-seaview' }
    ]
  },
  hotel: {
    id: 'hotel',
    name: 'JOI HOTEL',
    tagline: 'Where Joy Feels Effortless',
    heroLines: ['WHERE JOY', 'FEELS EFFORTLESS'],
    heroImg: '/assets/images/brand-hotel.jpg',
    paragraphs: {
      vi: [
        [
          { bold: 'Joi Hotel' },
          ' là lựa chọn lưu trú dành cho những ai đề cao sự tiện nghi và thoải mái, mang đến trải nghiệm lưu trú dễ dàng và an tâm trong suốt kỳ nghỉ.'
        ],
        [
          'Với tinh thần ',
          { italic: 'Where Joy Feels Effortless' },
          ', mọi điểm chạm tại ',
          { bold: 'Joi Hotel' },
          ' đều được tối ưu để chuyến đi của bạn trở nên nhẹ nhàng nhất — từ thủ tục nhận phòng nhanh gọn đến sự đồng hành của đội ngũ lễ tân chuyên nghiệp, trẻ trung phục vụ 24/7.'
        ],
        [
          'Bên cạnh hệ thống phòng nghỉ gọn gàng và đầy đủ tiện nghi, các cơ sở ',
          { bold: 'Joi Hotel' },
          ' còn sở hữu khu vực sảnh chờ ấm áp, sân thượng ngắm toàn cảnh phố biển Vũng Tàu và bãi đậu xe riêng thuận tiện cho cả khách công tác lẫn gia đình.'
        ]
      ],
      en: [
        [
          { bold: 'Joi Hotel' },
          ' is designed for travelers who value convenience and comfort, delivering an effortless and reassuring stay throughout your journey.'
        ],
        [
          'Guided by ',
          { italic: 'Where Joy Feels Effortless' },
          ', every touchpoint is streamlined with friendly 24/7 front-desk hospitality, cozy lounges, rooftop city views, and private parking.'
        ]
      ]
    },
    branchIntro: {
      vi: ['Hiện tại, hệ thống ', { bold: 'Joi Hotel' }, ' có chi nhánh tiêu biểu tại Vũng Tàu:'],
      en: ['Currently, ', { bold: 'Joi Hotel' }, ' operates its flagship location in Vung Tau:']
    },
    branches: [
      { label: 'Joi Central Hotel – 07 Tạ Uyên', area: 'trung-tam', slug: 'joi-central-hotel' }
    ]
  },
  home: {
    id: 'home',
    name: 'BY JOI',
    tagline: 'Where You Feel At Home',
    heroLines: ['WHERE YOU', 'FEEL AT HOME'],
    heroImg: '/assets/images/brand-home.jpg',
    paragraphs: {
      vi: [
        [
          'Được thiết kế với ngôn ngữ tinh tế và ấm áp hơn, ',
          { bold: 'by Joi' },
          ' mang đến trải nghiệm sống nhẹ nhàng, riêng tư và gần gũi, phù hợp cho những kỳ nghỉ cần sự thoải mái và tự do.'
        ],
        [
          'Áp dụng mô hình ',
          { italic: 'tự check-in linh hoạt (Self check-in)' },
          ' cùng không gian sinh hoạt đầy đủ tiện nghi và khoảng xanh thư giãn, ',
          { bold: 'by Joi' },
          ' cho phép gia đình, nhóm bạn hoặc những chuyến staycation dài ngày tận hưởng nhịp sống riêng mà vẫn có sự hỗ trợ từ xa nhanh chóng từ đội ngũ Joi.'
        ]
      ],
      en: [
        [
          'Designed with a warmer, more intimate language, ',
          { bold: 'by Joi' },
          ' offers a gentle, private, and relaxed living experience ideal for unhurried stays.'
        ],
        [
          'Featuring ',
          { italic: 'flexible self check-in' },
          ', thoughtful amenities, and cozy living areas, ',
          { bold: 'by Joi' },
          ' is tailored for families, friends, and extended staycations.'
        ]
      ]
    },
    branchIntro: {
      vi: ['Hiện tại, hệ thống ', { bold: 'by Joi' }, ' có 3 chi nhánh tại Vũng Tàu:'],
      en: ['Currently, ', { bold: 'by Joi' }, ' operates 3 locations in Vung Tau:']
    },
    branches: [
      { label: 'Hoàng Anh by Joi – i41 Phan Huy Ích', area: 'trung-tam', slug: 'hoang-anh-by-joi' },
      { label: 'Anthony by Joi – i43 Phan Huy Ích', area: 'bai-sau', slug: 'anthony-by-joi' },
      { label: 'The Hidden Villa by Joi – 69/9 Phan Chu Trinh', area: 'bai-truoc', slug: 'the-hidden-villa-by-joi' }
    ]
  },
  partner: {
    id: 'partner',
    name: 'JOI PARTNER',
    tagline: 'Curated Stays, Shared Standards',
    heroLines: ['CURATED STAYS', 'SHARED STANDARDS'],
    heroImg: '/assets/images/brand-partner.jpg',
    paragraphs: {
      vi: [
        [
          { bold: 'Joi Partner' },
          ' là mạng lưới các cơ sở lưu trú được ',
          { bold: 'Joi Hospitality' },
          ' chọn lọc và hợp tác, cùng chia sẻ tiêu chuẩn vận hành, tinh thần phục vụ và định hướng trải nghiệm.'
        ],
        [
          'Mỗi điểm đến trong hệ thống đối tác đều đáp ứng những tiêu chí khắt khe về vị trí, tiện ích nghỉ dưỡng và sự chỉn chu trong đón tiếp — mở rộng thêm nhiều lựa chọn lưu trú đa dạng cho hành trình khám phá Vũng Tàu của bạn.'
        ]
      ],
      en: [
        [
          { bold: 'Joi Partner' },
          ' is a curated network of accommodation properties vetted by ',
          { bold: 'Joi Hospitality' },
          ', sharing the same operational standards, service spirit, and guest experience vision.'
        ]
      ]
    },
    branchIntro: {
      vi: ['Các cơ sở tiêu biểu thuộc hệ thống ', { bold: 'Joi Partner' }, ' tại Vũng Tàu:'],
      en: ['Featured ', { bold: 'Joi Partner' }, ' properties in Vung Tau:']
    },
    branches: [
      { label: 'Kim Minh Boutique – Khu vực Bãi Sau, Vũng Tàu', area: 'bai-sau', slug: 'kim-minh-boutique' },
      { label: 'Kim Minh Apartment – Khu vực Bãi Trước, Vũng Tàu', area: 'bai-truoc', slug: 'kim-minh-apartment' }
    ]
  }
};

function renderRuns(runs) {
  return runs.map((part, idx) => {
    if (typeof part === 'string') return <span key={idx}>{part}</span>;
    if (part.bold) return <strong key={idx}>{part.bold}</strong>;
    if (part.italic) return <em key={idx}>{part.italic}</em>;
    return null;
  });
}

export default function BrandDetailPage({
  brandId = 'boutique',
  lang,
  onBackToBrands,
  onSelectBrand,
  onOpenProperty,
  onOpenBooking
}) {
  const brand = BRAND_EDITORIAL[brandId] || BRAND_EDITORIAL.boutique;
  const paragraphs = brand.paragraphs[lang] || brand.paragraphs.vi;
  const branchIntro = brand.branchIntro[lang] || brand.branchIntro.vi;

  return (
    <main className="brand-detail-page">
      {/* Full-bleed Hero Banner with giant yellow title */}
      <section
        className="brand-editorial-hero"
        style={{ backgroundImage: `url('${brand.heroImg}')` }}
        aria-label={brand.name}
      >
        <div className="brand-editorial-hero-overlay" />
        <div className="container brand-editorial-hero-inner">
          <h1 className="brand-editorial-hero-title">
            <span>{brand.heroLines[0]}</span>
            <span>{brand.heroLines[1]}</span>
          </h1>
        </div>
      </section>

      {/* Clean White Editorial Article Section */}
      <section className="brand-editorial-body-section">
        <div className="brand-editorial-container">
          <h2 className="brand-editorial-heading">{brand.name}</h2>
          <p className="brand-editorial-tagline">{brand.tagline}</p>

          <div className="brand-editorial-prose">
            {paragraphs.map((runs, idx) => (
              <p key={idx}>{renderRuns(runs)}</p>
            ))}

            <p className="brand-editorial-branch-intro">{renderRuns(branchIntro)}</p>

            <ul className="brand-editorial-branch-list">
              {brand.branches.map((branch) => (
                <li key={branch.label}>
                  <button
                    type="button"
                    className="brand-editorial-branch-link"
                    onClick={() =>
                      branch.slug && onOpenProperty
                        ? onOpenProperty(branch.slug)
                        : onOpenBooking(brand.id, branch.area)
                    }
                  >
                    {branch.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="brand-editorial-footer-actions">
            <button
              type="button"
              className="brand-editorial-book-btn"
              onClick={() => onOpenBooking(brand.id)}
            >
              {lang === 'vi' ? `Đặt phòng ${brand.name} ↗` : `Book ${brand.name} ↗`}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
