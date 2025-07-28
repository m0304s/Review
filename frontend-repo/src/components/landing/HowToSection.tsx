// src/components/landing/HowToSection.tsx

interface HowToSectionProps {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  imagePosition?: 'left' | 'right';
}

const HowToSection = ({
  title,
  subtitle,
  description,
  imageUrl,
  imageAlt,
  imagePosition = 'right',
}: HowToSectionProps) => {
  const isImageRight = imagePosition === 'right';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
      <div className={isImageRight ? 'md:order-1' : 'md:order-2'}>
        <p className="text-blue-600 font-semibold">{subtitle}</p>
        <h2 className="text-4xl font-bold text-gray-900 my-4">{title}</h2>
        <p className="text-gray-600 leading-relaxed">{description}</p>
      </div>
      <div className={isImageRight ? 'md:order-2' : 'md:order-1'}>
        <img
          src={imageUrl}
          alt={imageAlt}
          className="w-full h-auto rounded-lg shadow-xl"
        />
      </div>
    </div>
  );
};

export default HowToSection;
