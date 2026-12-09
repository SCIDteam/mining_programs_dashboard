import type { DashboardData, ProgramData } from "../types";
import { COLORS } from "../constants";

export interface Option {
  id: string;
  label: string;
}

export interface DegreeOption extends Option {
  color: string;
}

export function getUnitOptions(data: DashboardData) {
  return {
    specializations: {
      label: "Specializations",
      options: Object.keys(data.specializations)
        .sort()
        .map((id) => ({ id, label: id })),
    },
    departments: {
      label: "Departments",
      options: Object.keys(data.departments)
        .sort()
        .map((id) => ({ id, label: id })),
    },
  };
}

export function getDegreeOptions(unit?: ProgramData): Option[] {
  if (!unit) return [];

  const degrees = new Set([
    ...unit.admissions.yearly.map((row) => row.degree),
    ...unit.enrollment.yearly.map((row) => row.degree),
    ...unit.degreesAwarded.yearly.map((row) => row.degree),
  ]);

  return [...degrees]
    .sort()
    .map((degree) => ({
      id: degree,
      label: degree,
    }));
}

export function getDegreeColors(
  data: DashboardData
): Record<string, string> {
  const units = [
    ...Object.values(data.specializations),
    ...Object.values(data.departments),
  ];

  const degrees = new Set(
    units.flatMap((unit) => [
      ...unit.admissions.yearly,
      ...unit.enrollment.yearly,
      ...unit.degreesAwarded.yearly,
    ]).map((row) => row.degree)
  );

  return Object.fromEntries(
    [...degrees].sort().map((degree, index) => [
      degree,
      COLORS[index % COLORS.length],
    ])
  );
}