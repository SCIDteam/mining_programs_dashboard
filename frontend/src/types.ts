export type TabId = 'admission' | 'enrollment' | 'degrees'
export type MetricId = 'admissions' | 'enrollment' | 'degreesAwarded'
export type UnitType = 'specializations' | 'departments'

export interface YearlyStat {
  degree: string;
  year: number;
  count: number;
}

export interface Total {
  degree: string;
  total: number;
}

export interface ProgramData {
  admissions: {
    yearly: YearlyStat[],
    totals: Record<string, number>;
  };
  enrollment: {
    yearly: YearlyStat[],
    totals: Record<string, number>;
  };
  degreesAwarded: {
    yearly: YearlyStat[],
    totals: Record<string, number>;
  };
}

export interface Option {
  id: string;
  label: string;
  color?: string;
}

export interface DashboardData {
  specializations: Record<string, ProgramData>;
  departments: Record<string, ProgramData>;
}