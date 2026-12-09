import type { ProgramData, TabId, Option, MetricId } from "../types";

interface ChartProps {
  tab: TabId;
  options: Option[];
  unit: ProgramData | undefined;
}

const TAB_METRICS: Record<TabId, keyof Pick<ProgramData, MetricId>> = {
  admission: "admissions",
  enrollment: "enrollment",
  degrees: "degreesAwarded",
};

export function Chart({ tab, options, unit }: ChartProps) {
  const width = 900;
  const height = 370;
  const padding = { top: 20, right: 24, bottom: 42, left: 58 };

  if (!unit || !options.length) {
    return (
      <div className="grid h-[370px] place-items-center text-sm text-slate-500">
        Select at least one degree and one specialization or department.
      </div>
    );
  }

  const metric = TAB_METRICS[tab];
  const yearly = unit[metric].yearly;

  const years = [
    ...new Set(yearly.map((row) => row.year)),
  ].sort((a, b) => a - b);

  if (!years.length) {
    return (
      <div className="grid h-[370px] place-items-center text-sm text-slate-500">
        No data available for this selection.
      </div>
    );
  }

  const data = options.map((option) => ({
    option,
    values: years.map((year) =>
      yearly
        .filter(
          (row) =>
            row.degree === option.id &&
            row.year === year
        )
        .reduce((sum, row) => sum + row.count, 0)
    ),
  }));

  const maxValue = Math.max(
    ...data.flatMap((series) => series.values),
    10
  );

  const step = 10 ** Math.floor(
    Math.log10(Math.max(maxValue, 1))
  );

  const chartMax = Math.ceil(maxValue / step) * step || 1;

  const x = (index: number) =>
    padding.left +
    (index * (width - padding.left - padding.right)) /
      Math.max(years.length - 1, 1);

  const y = (value: number) =>
    padding.top +
    (1 - value / chartMax) *
      (height - padding.top - padding.bottom);

  const formatValue = (value: number) =>
    value >= 1000
      ? `${Math.round(value / 1000)}k`
      : String(value);

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="min-w-[650px] w-full"
        role="img"
        aria-label={`${tab} trend chart`}
      >
        {/* Grid lines and Y-axis */}
        {Array.from({ length: 5 }).map((_, index) => {
          const value = chartMax - (chartMax / 4) * index;

          const yPosition =
            padding.top +
            ((height - padding.top - padding.bottom) / 4) * index;

          return (
            <g key={index}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={yPosition}
                y2={yPosition}
                stroke="#d6ccc2"
              />
              <text
                x={padding.left - 12}
                y={yPosition + 4}
                textAnchor="end"
                className="fill-slate-500 text-[12px]"
              >
                {formatValue(value)}
              </text>
            </g>
          );
        })}

        {/* X-axis */}
        {years.map((year, index) => (
          <text
            key={year}
            x={x(index)}
            y={height - 10}
            textAnchor="middle"
            className="fill-slate-500 text-[12px]"
          >
            {year}
          </text>
        ))}

        {/* Degree trends */}
        {data.map(({ option, values }) => (
          <g key={option.id}>
            <path
              d={values
                .map(
                  (value, index) =>
                    `${index ? "L" : "M"} ${x(index)} ${y(value)}`
                )
                .join(" ")}
              fill="none"
              stroke={option.color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {values.map((value, index) => (
              <g key={index}>
                <circle
                  key={index}
                  cx={x(index)}
                  cy={y(value)}
                  r="3"
                  fill="white"
                  stroke={option.color}
                  strokeWidth="2"
                />
                <text
                  x={x(index)}
                  y={y(value) - 10}
                  textAnchor="middle"
                  fontSize={11}
                  fill="#5c677d"
                >
              {value}
            </text>
            </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}