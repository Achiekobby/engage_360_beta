import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { Reveal, StaggerItem, StaggerReveal } from '../../motion';
import { useContactAgeLocationStatistics } from '../../../hooks/useContactAgeLocationStatistics';
import { useContactDemographics } from '../../../hooks/useContactDemographics';
import SectionHeader from './SectionHeader';
import HorizontalRankChart from './HorizontalRankChart';
import { GenderDonutChart, AgeGroupPieChart } from './DemographicCharts';

const AGE_COLORS = ['#F5A623', '#0B1354', '#E53935', '#F4B183', '#8B2942', '#2E7DAD', '#1F9D55', '#6B4FE0'];

function genderColor(label, index) {
  const key = String(label).trim().toLowerCase();
  if (key === 'male') return '#0B1354';
  if (key === 'female') return '#F5A623';
  return AGE_COLORS[index % AGE_COLORS.length];
}

function withDisplay(items) {
  return items.map((item) => ({
    ...item,
    display: Number(item.value || 0).toLocaleString(),
  }));
}

function withColors(items, colorFor) {
  return items.map((item, index) => ({
    ...item,
    color: colorFor(item.label, index),
  }));
}

export default function DemographicOverviewSection() {
  const { demographics, isError, error, refetch } = useContactDemographics();
  const {
    ageLocation,
    isError: isAgeLocationError,
    error: ageLocationError,
    refetch: refetchAgeLocation,
  } = useContactAgeLocationStatistics();

  const charts = useMemo(() => ({
    region: withDisplay(demographics?.region || []),
    gender: withColors(demographics?.gender || [], genderColor),
    age: withColors(ageLocation?.age || [], (_, index) => AGE_COLORS[index % AGE_COLORS.length]),
    location: withDisplay(ageLocation?.location || []),
  }), [demographics, ageLocation]);

  const loadError = isError
    ? error
    : isAgeLocationError
      ? ageLocationError
      : null;

  return (
    <section className="border-t border-[#EEF0F4] pt-6 sm:pt-7">
      <Reveal variant="fadeUp" amount={0.15}>
        <SectionHeader
          icon={BarChart3}
          title="Business Demographic Overview"
          subtitle="Insights into customer composition across location, age, and gender"
        />
      </Reveal>

      {loadError ? (
        <div className="mt-4 flex flex-col items-start gap-3 rounded-sm border border-[#F5D0D0] bg-[#FFF7F7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#B42318]">
            {loadError?.message || 'Customer demographics could not be loaded.'}
          </p>
          <button
            type="button"
            onClick={() => {
              refetch();
              refetchAgeLocation();
            }}
            className="cursor-pointer rounded-sm border border-[#F5D0D0] bg-white px-3 py-2 text-sm font-semibold text-[#B42318]"
          >
            Try again
          </button>
        </div>
      ) : null}

      <StaggerReveal
        className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-4"
        stagger={0.08}
      >
        <StaggerItem>
          <HorizontalRankChart title="Customers by Region" items={charts.region} />
        </StaggerItem>
        <StaggerItem>
          <GenderDonutChart title="Customers by Gender" items={charts.gender} />
        </StaggerItem>
        <StaggerItem>
          <AgeGroupPieChart title="Customers by Age Group" items={charts.age} />
        </StaggerItem>
        <StaggerItem>
          <HorizontalRankChart title="Customers by Location" items={charts.location} />
        </StaggerItem>
      </StaggerReveal>
    </section>
  );
}
