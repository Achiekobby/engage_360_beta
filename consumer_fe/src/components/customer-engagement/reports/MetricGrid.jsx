import { StaggerItem, StaggerReveal } from '../../motion';
import MetricCard from '../dashboard/MetricCard';

// Colour pairs for MetricCard, matching the Customers tab cards.
const CARD_TONES = {
  purple: { accent: 'bg-[#EDE8F8] text-primary', bar: 'from-primary to-[#6B4FE0]' },
  green: { accent: 'bg-[#E8F8EF] text-[#1F9D55]', bar: 'from-[#1F9D55] to-[#34D399]' },
  blue: { accent: 'bg-[#E8F4FC] text-[#2E7DAD]', bar: 'from-[#2E7DAD] to-[#5B9FD4]' },
  orange: { accent: 'bg-[#FFF4E8] text-[#E67E22]', bar: 'from-[#E67E22] to-[#F5A623]' },
};

export default function MetricGrid({ metrics }) {
  return (
    <StaggerReveal className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" stagger={0.05}>
      {metrics.map(({ tone, ...metric }) => (
        <StaggerItem key={metric.label}>
          <MetricCard {...metric} {...CARD_TONES[tone]} />
        </StaggerItem>
      ))}
    </StaggerReveal>
  );
}
