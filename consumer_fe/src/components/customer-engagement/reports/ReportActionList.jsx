import { useNavigate } from 'react-router-dom';

// A titled card of rows, each pairing a short message with one action button.
export default function ReportActionList({ title, subtitle, items }) {
  const navigate = useNavigate();

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">{title}</h2>
      <p className="mt-1 text-sm text-[#717171]">{subtitle}</p>

      <ul className="mt-3 divide-y divide-[#F0F2F7]">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <div className="min-w-0">
              {item.title ? (
                <p className="text-sm font-semibold text-[#0B1354]">{item.title}</p>
              ) : null}
              <p className={item.title ? 'mt-0.5 text-sm text-[#5B6275]' : 'text-sm text-[#0B1354]'}>
                {item.text}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(item.to)}
              className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-[#EDE8F8] px-4 text-sm font-semibold text-primary transition-colors duration-200 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              {item.action}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
