
import pandas as pd
from pathlib import Path
import json

START_YEAR = 2010
END_YEAR = 2026

def read_data(
        enrollment_path: Path,
        admission_path: Path,
        degrees_path: Path
    ) -> dict[str, pd.DataFrame]:
    return {
        "enrollment": pd.read_excel(enrollment_path, sheet_name="Data" ,skiprows=3),
        "admission": pd.read_excel(admission_path, sheet_name="Data"),
        "degrees": pd.read_excel(degrees_path, sheet_name="Data", skiprows=3)
    }

def preprocess_data(data: dict[str, pd.DataFrame]):
    admission_df = data["admission"].copy()

    data["admission"] = admission_df[
        admission_df["Registration Year"].between(START_YEAR, END_YEAR)
        & (admission_df["Senate"] == "Vancouver")
    ].copy()

    enrollment_df = data["enrollment"].copy()
    enrollment_df["Specialization"] = enrollment_df["Specialization"].str.strip()
    enrollment_df["Senate"] = enrollment_df["Senate"].str.strip()

    data["enrollment"] = enrollment_df[
        enrollment_df["Academic Year"].between(START_YEAR, END_YEAR)
        & (enrollment_df["Senate"] == "Vancouver")
        & (enrollment_df["Registration Status"] != "On leave")
    ].copy()

    degrees_df = data["degrees"].copy()
    
    data["degrees"] = degrees_df[
        degrees_df["Graduation Year"].between(START_YEAR, END_YEAR)
        & (degrees_df["Senate"] == "Vancouver")
    ].copy()


def aggregate_program_stats(
        df: pd.DataFrame,
        program: str,
        program_col: str,
        year_col: str,
        value_col: str,
    ) -> dict:

    filtered = df.loc[
        df[program_col] == program
    ]

    yearly = (
        filtered
        .groupby(["Degree", year_col], as_index=False)[value_col]
        .sum()
    )

    yearly.columns = ["degree", "year", "count"]
    yearly = yearly.sort_values(["degree", "year"])

    totals = (
        yearly.groupby("degree")["count"]
        .sum()
        .to_dict()
    )

    return {
        "yearly": yearly.to_dict(orient="records"),
        "totals": totals,
    }

def aggregate_program_data(
        data: dict[str, pd.DataFrame],
        program: str,
        program_col: str,
        degrees_program_col: str | None = None,
    ) -> dict:

    return {
        "admissions": aggregate_program_stats(
            data["admission"],
            program,
            program_col,
            "Registration Year",
            "Registration",
        ),
        "enrollment": aggregate_program_stats(
            data["enrollment"],
            program,
            program_col,
            "Academic Year",
            "Count",
        ),
        "degreesAwarded": aggregate_program_stats(
            data["degrees"],
            program,
            degrees_program_col or program_col,
            "Graduation Year",
            "Count",
        ),
    }

def export_dashboard_data(
    data: dict[str, pd.DataFrame],
    specializations: list[str],
    departments: list[str],
    output_path: Path,
) -> None:

    dashboard_data = {
        "specializations": {},
        "departments": {},
    }

    for program in specializations:
        dashboard_data["specializations"][program] = (
            aggregate_program_data(
                data=data,
                program=program,
                program_col="Specialization",
            )
        )

    for program in departments:
        dashboard_data["departments"][program] = (
            aggregate_program_data(
                data=data,
                program=program,
                program_col="Administrative Department",
                degrees_program_col=(
                    "Specialization"
                    if program == "MINE"
                    else None
                ),
            )
        )

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with open(output_path, "w", encoding="utf-8") as file:
        json.dump(
            dashboard_data,
            file,
            indent=2,
        )

def main():
    enrollment_path = Path("source_data/UBC G+PS Graduate Student Enrolment.xlsx")
    admissions_path = Path("source_data/UBC G+PS Graduate Student Admissions.xlsx")
    degrees_path = Path("source_data/UBC G+PS Graduate Degrees Awarded.xlsx")

    data = read_data(
        enrollment_path=enrollment_path,
        admission_path=admissions_path,
        degrees_path=degrees_path
    )

    preprocess_data(data=data)

    specializations = [
        "GEOE",
        "GEOL",
        "GEOP"
    ]
    departments = [
        "MTRL",
        "MINE"
    ]

    export_dashboard_data(
        data=data,
        specializations=specializations,
        departments=departments,
        output_path=Path('dashboard_data.json'),
    )
    
if __name__ == "__main__":
    main()