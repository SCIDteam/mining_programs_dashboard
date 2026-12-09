import { useState, useMemo } from "react";
import "./index.css";

import { useDashboardData } from "./DataContext";

import { TABS } from "./constants";
import type { TabId, UnitType } from "./types";

import {
  getUnitOptions,
  getDegreeOptions,
  getDegreeColors,
} from "./utils/dashboardOptions";

import { MultiSelect } from "./components/MultiSelect";
import { Select } from "./components/Select";
import { Chart } from "./components/Chart";

type SelectedUnit = `${UnitType}:${string}`;

export default function App() {
  const { data, loading, error } = useDashboardData();

  const [activeTab, setActiveTab] = useState<TabId>("admission");

  const [selectedUnit, setSelectedUnit] =
    useState<SelectedUnit>("specializations:GEOE");

  const [selectedDegrees, setSelectedDegrees] =
    useState<string[] | null>(null);

  const [degreesOpen, setDegreesOpen] = useState(false);

  const [selectedUnitType, selectedUnitId] =
    selectedUnit.split(":") as [UnitType, string];

  const selectedUnitData = data?.[selectedUnitType]?.[selectedUnitId];

  const unitOptions = useMemo(
    () => data ? getUnitOptions(data) : null,
    [data]
  );

  const degreeOptions = useMemo(
    () => getDegreeOptions(selectedUnitData),
    [selectedUnitData]
  );

  const degreeColors = useMemo(
    () => data ? getDegreeColors(data) : {},
    [data]
  );

  const activeDegrees =
    selectedDegrees ?? degreeOptions.map((option) => option.id);

  const selectedOptions = degreeOptions
    .filter((option) => activeDegrees.includes(option.id))
    .map((option) => ({
      ...option,
      color: degreeColors[option.id],
    }));

  const handleUnitChange = (value: SelectedUnit) => {
    setSelectedUnit(value);
    setSelectedDegrees(null);
  };

  const toggleDegree = (value: string) => {
    setSelectedDegrees((current) => {
      const selected =
        current ?? degreeOptions.map((option) => option.id);

      return selected.includes(value)
        ? selected.filter((id) => id !== value)
        : [...selected, value];
    });
  };

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!data) return <p>No data available.</p>;

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-12">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">Mining Programs: Admissions, Enrolment & Degrees Awarded</h1>
        </header>

        <nav className="flex border-b border-slate-200" aria-label="Data type">
          {(Object.keys(TABS) as TabId[]).map((tabId) => (
            <button
              key={tabId}
              onClick={() => setActiveTab(tabId)}
              className={`border-b-2 px-4 py-2.5 text-sm font-medium ${
                activeTab === tabId
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {TABS[tabId].label}
            </button>
          ))}
        </nav>

        <section className="py-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold">{TABS[activeTab].title}</h2>
          </div>

          <div className="mb-8 grid max-w-2xl gap-4 sm:grid-cols-2">
            <Select label="Select a Specialization or Department" value={selectedUnit} unitOptions={unitOptions} onChange={setSelectedUnit} />
            <MultiSelect
              label="Select One or More Degrees"
              selected={activeDegrees}
              degreeOptions={degreeOptions}
              open={degreesOpen}
              onOpen={() => setDegreesOpen((current) => !current)}
              onChange={toggleDegree}
            />
          </div>

          <div className="rounded-lg border border-slate-200">
            <div className="flex min-h-14 flex-wrap items-center gap-x-5 gap-y-2 border-b border-slate-200 px-5 py-3">
              {selectedOptions.length ? (
                selectedOptions.map((option) => (
                  <div key={option.id} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <span className="h-0.5 w-5" />
                    <span className="size-3.5 rounded-full" style={{ backgroundColor: option.color }} />
                    {option.label}
                  </div>
                ))
              ) : (
                <span className="text-xs text-slate-400">No values selected</span>
              )}
              <span className="ml-auto text-xs text-slate-400">{TABS[activeTab].unit}</span>
            </div>
            <div className="p-3 md:p-5">
              <Chart
                tab={activeTab}
                options={selectedOptions}
                unit={selectedUnitData}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}