
import type { TabId } from "./types.ts";

export const TABS: Record<TabId, { label: string; title: string; base: number[]; unit: string }> = {
  admission: {
    label: 'Admissions',
    title: 'Student Registrations',
    base: [18200, 17800, 20400, 22900, 24700, 26800],
    unit: 'Registrations',
  },
  enrollment: {
    label: 'Enrollment',
    title: 'Enrolled students',
    base: [11400, 11200, 11900, 12500, 13100, 13700],
    unit: 'Students',
  },
  degrees: {
    label: 'Degrees',
    title: 'Degrees awarded',
    base: [2850, 3010, 3180, 3290, 3480, 3650],
    unit: 'Degrees',
  },
}

export const COLORS = [
  "#ef476f",
  "#ffd166",
  "#84a98c",
  "#118ab2",
  "#073b4c"
];