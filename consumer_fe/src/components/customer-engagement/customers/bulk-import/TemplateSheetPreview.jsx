import { clsx } from 'clsx';
import { STANDARD_FIELD_KEYS } from '../../../../services/customer-engagement/contactFields';
import { normalizeHeaderName } from '../../../../utils/contact-import/constants';

const SAMPLE_BY_KEY = {
  first_name: 'Ama',
  last_name: 'Mensah',
  phone_number: '233241234567',
  email: 'ama@example.com',
  gender: 'Female',
  region: 'Greater Accra',
  location: 'Accra',
  residential_location: 'Accra',
  residential_address: '12 Independence Ave',
  customer_type: 'Individual',
  date_of_birth: '1992-04-18',
  age_range: '25-34',
  religion: 'Optional',
};

const TONE = {
  system: {
    label: 'System generated',
    swatch: 'bg-[#0B1354]',
    head: 'bg-[#0B1354] text-white',
    cell: 'bg-[#F4F6FB]',
  },
  used: {
    label: 'Already in use',
    swatch: 'bg-[#0F766E]',
    head: 'bg-[#0F766E] text-white',
    cell: 'bg-[#E6F7F4]',
  },
  added: {
    label: 'Added for this file',
    swatch: 'bg-primary',
    head: 'bg-primary text-white',
    cell: 'bg-[#F7F8FF]',
  },
};

function columnLetter(index) {
  let n = index + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

function columnTone(field, lockedKeys) {
  if (STANDARD_FIELD_KEYS.includes(field.key)) return 'system';
  if (lockedKeys.includes(field.key)) return 'used';
  return 'added';
}

export default function TemplateSheetPreview({ columns = [], lockedKeys = [] }) {
  const headings = columns
    .map((field) => {
      const key = normalizeHeaderName(field.key || field.label || '');
      if (!key) return null;
      return {
        key,
        label: field.label || key,
        tone: columnTone(field, lockedKeys),
        sample: SAMPLE_BY_KEY[key] || 'Sample',
      };
    })
    .filter(Boolean);

  return (
    <div className="min-w-0 space-y-3">
      <div className="overflow-hidden rounded-sm border border-[#E4E4E7] bg-white shadow-[0_10px_30px_rgba(11,19,84,0.06)]">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E4E4E7] bg-[#F4F5F7] px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7]" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7]" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7]" aria-hidden="true" />
          <p className="min-w-0 truncate text-xs font-semibold text-[#0B1354]">Contacts.xlsx</p>
          <p className="ml-auto text-[11px] font-medium text-[#717171]">
            {headings.length} column{headings.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-max min-w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#FAFBFC]">
                <th className="sticky left-0 z-10 w-10 border-b border-r border-[#EEF0F4] bg-[#FAFBFC] px-2 py-1.5 text-center text-[10px] font-semibold text-[#A1A1AA]">
                  #
                </th>
                {headings.map((heading, index) => (
                  <th
                    key={`${heading.key}-letter`}
                    className="min-w-36 border-b border-r border-[#EEF0F4] px-3 py-1.5 text-[10px] font-semibold text-[#A1A1AA] last:border-r-0"
                  >
                    {columnLetter(index)}
                  </th>
                ))}
              </tr>
              <tr>
                <th className="sticky left-0 z-10 border-b border-r border-[#E4E4E7] bg-[#F4F5F7] px-2 py-2 text-center text-[11px] font-bold text-[#717171]">
                  1
                </th>
                {headings.map((heading) => (
                  <th
                    key={heading.key}
                    className={clsx(
                      'min-w-36 border-b border-r border-white/20 px-3 py-2 align-top last:border-r-0',
                      TONE[heading.tone].head,
                    )}
                  >
                    <p className="break-words text-sm font-semibold">{heading.label}</p>
                    <p className="mt-0.5 break-all font-mono text-[10px] font-medium text-white/75">
                      {heading.key}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="sticky left-0 border-r border-[#EEF0F4] bg-[#FAFBFC] px-2 py-2 text-center text-[11px] font-semibold text-[#717171]">
                  2
                </td>
                {headings.map((heading) => (
                  <td
                    key={`${heading.key}-sample`}
                    className={clsx(
                      'min-w-36 border-r border-[#EEF0F4] px-3 py-2 text-sm text-[#52525B] last:border-r-0',
                      TONE[heading.tone].cell,
                    )}
                  >
                    <span className="italic">{heading.sample}</span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <ul className="flex flex-wrap gap-2">
        {Object.entries(TONE).map(([key, tone]) => (
          <li
            key={key}
            className="inline-flex items-center gap-1.5 rounded-sm bg-white px-2 py-1 text-[11px] font-semibold text-[#52525B] ring-1 ring-[#E4E4E7]"
          >
            <span className={clsx('h-2.5 w-2.5 rounded-sm', tone.swatch)} aria-hidden="true" />
            {tone.label}
          </li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-[#717171]">
        Row 1 is the heading row the file must use. Row 2 is an example only and is not imported.
      </p>
    </div>
  );
}
