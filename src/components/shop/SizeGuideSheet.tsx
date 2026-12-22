import { Ruler } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';

interface SizeGuideSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const UK_SIZE_CHART = [
  { uk: 'UK 4', eu: '37', us: '6.5', cm: '23.0' },
  { uk: 'UK 5', eu: '38', us: '7.5', cm: '23.8' },
  { uk: 'UK 6', eu: '39', us: '8.5', cm: '24.6' },
  { uk: 'UK 7', eu: '41', us: '8', cm: '25.4' },
  { uk: 'UK 8', eu: '42', us: '9', cm: '26.2' },
  { uk: 'UK 9', eu: '43', us: '10', cm: '27.1' },
  { uk: 'UK 10', eu: '44', us: '11', cm: '27.9' },
  { uk: 'UK 11', eu: '45', us: '12', cm: '28.8' },
];

export default function SizeGuideSheet({
  open,
  onOpenChange,
}: SizeGuideSheetProps) {
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="UK Size Guide"
      description="Standard Solstice footwear measurements across UK, EU, US, and foot length."
    >
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-2xl border border-black/[0.06] bg-white p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mist text-teal-deep">
            <Ruler className="h-4 w-4" strokeWidth={2} />
          </div>
          <div className="text-xs leading-relaxed text-ink-muted">
            <p className="font-semibold text-ink">How to measure</p>
            <p className="mt-1">
              Stand flat on a sheet of paper, mark the longest point from heel
              to toe, and match your measurement in centimetres below. If
              between sizes, size up for sneakers and trainers.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-black/[0.06] bg-mist/70 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">UK Size</th>
                <th className="px-4 py-3">EU</th>
                <th className="px-4 py-3">US</th>
                <th className="px-4 py-3">Foot (cm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {UK_SIZE_CHART.map((row) => (
                <tr
                  key={row.uk}
                  className="transition-colors hover:bg-mist/40"
                >
                  <td className="px-4 py-2.5 font-semibold text-ink">
                    {row.uk}
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">{row.eu}</td>
                  <td className="px-4 py-2.5 text-ink-muted">{row.us}</td>
                  <td className="px-4 py-2.5 font-medium text-ink">
                    {row.cm} cm
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Sheet>
  );
}
