// src/components/interview/guide/InterviewGuideContent.tsx
'use client';

import Card from '@/components/ui/Card';
import { guideSections } from '@/data/interviewGuideData';
import InterviewStartCard from './InterviewStartCard';

const GuideSection = ({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) => (
  <div className="mb-6">
    <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
      <Icon className="mr-2 text-xl text-gray-600" />
      {title}
    </h3>
    <ul className="text-gray-600 space-y-2 pl-8 list-disc">{children}</ul>
  </div>
);

export default function InterviewGuideContent() {
  return (
    <main className="px-6 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">면접 준비</h1>
          <p className="text-lg text-gray-600">
            면접 시작 전, 장비를 확인하고 안내사항을 숙지해주세요.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Guides */}
          <Card>
            {guideSections.map((section) => (
              <GuideSection
                key={section.title}
                title={section.title}
                icon={section.icon}
              >
                {section.items.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </GuideSection>
            ))}
          </Card>

          {/* Right Column: Device Test & Start */}
          <InterviewStartCard />
        </div>
      </div>
    </main>
  );
}
