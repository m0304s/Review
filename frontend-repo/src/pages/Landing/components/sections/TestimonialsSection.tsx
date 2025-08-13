// src/pages/Landing/components/sections/TestimonialsSection.tsx
import { memo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import { testimonialsData } from '../../landingPageData';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const TestimonialsSection = memo(() => {
  return (
    <section id="testimonials" className="h-screen bg-gray-50 flex items-center">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <p className="text-indigo-600 font-bold mb-2">사용자 후기</p>
        <h2 className="text-4xl font-bold text-gray-900 mb-12">Re:View를 경험한 사람들</h2>
        <div className="relative">
          <Swiper
            modules={[Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            loop={true}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            breakpoints={{ 
              640: { slidesPerView: 2, spaceBetween: 20 }, 
              768: { slidesPerView: 3, spaceBetween: 24 }, 
              1024: { slidesPerView: 4, spaceBetween: 28 } 
            }}
            className="!pb-8 max-w-full"
          >
            {testimonialsData.map((testimonial, index) => (
              <SwiperSlide key={index} className="pb-2">
                <div className="bg-white p-4 md:p-6 rounded-lg shadow-md flex flex-col items-center text-center h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <img
                    src={testimonial.avatar}
                    alt={`${testimonial.author}님의 프로필 사진`}
                    className="w-12 h-12 md:w-16 md:h-16 rounded-full mb-3 border-2 border-blue-100"
                  />
                  <p className="text-sm md:text-base text-gray-600 italic mb-4 flex-grow">"{testimonial.quote}"</p>
                  <div>
                    <h3 className="font-bold text-sm md:text-base text-gray-900">{testimonial.author}</h3>
                    <p className="text-xs md:text-sm text-gray-500">{testimonial.title}</p>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
});

export default TestimonialsSection;
