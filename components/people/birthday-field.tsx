"use client";

import { Select } from "@/components/ui/field";

const MONTHS = [
  { value: "01", label: "January", days: 31 },
  { value: "02", label: "February", days: 29 },
  { value: "03", label: "March", days: 31 },
  { value: "04", label: "April", days: 30 },
  { value: "05", label: "May", days: 31 },
  { value: "06", label: "June", days: 30 },
  { value: "07", label: "July", days: 31 },
  { value: "08", label: "August", days: 31 },
  { value: "09", label: "September", days: 30 },
  { value: "10", label: "October", days: 31 },
  { value: "11", label: "November", days: 30 },
  { value: "12", label: "December", days: 31 },
] as const;

export function BirthdayField({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const [month, day] = value ? value.split("-") : ["", ""];
  const monthMeta = MONTHS.find((m) => m.value === month);
  const maxDays = monthMeta?.days ?? 31;

  function handleMonth(nextMonth: string) {
    if (!nextMonth) {
      onChange("");
      return;
    }
    const nextMeta = MONTHS.find((m) => m.value === nextMonth);
    const limit = nextMeta?.days ?? 31;
    const clampedDay = day ? String(Math.min(Number(day), limit)).padStart(2, "0") : "01";
    onChange(`${nextMonth}-${clampedDay}`);
  }

  function handleDay(nextDay: string) {
    if (!month || !nextDay) return;
    onChange(`${month}-${nextDay}`);
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <Select aria-label="Birth month" value={month} onChange={(e) => handleMonth(e.target.value)}>
        <option value="">Month (optional)</option>
        {MONTHS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Birth day"
        value={month ? day : ""}
        onChange={(e) => handleDay(e.target.value)}
        disabled={!month}
      >
        <option value="">Day</option>
        {Array.from({ length: maxDays }, (_, idx) => {
          const d = String(idx + 1).padStart(2, "0");
          return (
            <option key={d} value={d}>
              {idx + 1}
            </option>
          );
        })}
      </Select>
    </div>
  );
}
