from fastapi import APIRouter, HTTPException
import pandas as pd
from pathlib import Path


router = APIRouter()


# ============================================================
# FILE PATHS
# ============================================================

CUSTOMER_FILE = Path(
    "data/processed/customer_clusters.csv"
)

PLAN_FILE = Path(
    "data/plans/tariff_plans.csv"
)


# ============================================================
# LOAD CUSTOMER
# ============================================================

def load_customer(phone_number: str):

    if not CUSTOMER_FILE.exists():

        raise HTTPException(
            status_code=500,
            detail=f"Customer dataset not found: {CUSTOMER_FILE}"
        )


    df = pd.read_csv(CUSTOMER_FILE)


    if "Phone Number" not in df.columns:

        raise HTTPException(
            status_code=500,
            detail="Phone Number column not found in customer dataset."
        )


    phone = str(phone_number).strip()


    customer = df[
        df["Phone Number"]
        .astype(str)
        .str.strip()
        == phone
    ]


    if customer.empty:

        raise HTTPException(
            status_code=404,
            detail="Customer not found in dataset."
        )


    return customer.iloc[0]


# ============================================================
# LOAD 25 REAL PLANS
# ============================================================

def load_plans():

    if not PLAN_FILE.exists():

        raise HTTPException(
            status_code=500,
            detail=f"Tariff plan file not found: {PLAN_FILE}"
        )


    plans = pd.read_csv(PLAN_FILE)


    if plans.empty:

        raise HTTPException(
            status_code=500,
            detail="Tariff plan dataset is empty."
        )


    return plans


# ============================================================
# SAFE NUMBER
# ============================================================

def number(row, column, default=0):

    try:

        value = row[column]

        if pd.isna(value):

            return default

        return float(value)

    except:

        return default


# ============================================================
# CUSTOMER USAGE
# ============================================================

def get_usage(customer):

    day_mins = number(
        customer,
        "Day Mins"
    )

    eve_mins = number(
        customer,
        "Eve Mins"
    )

    night_mins = number(
        customer,
        "Night Mins"
    )

    intl_mins = number(
        customer,
        "Intl Mins"
    )


    total_mins = number(
        customer,
        "total_mins",
        day_mins
        + eve_mins
        + night_mins
        + intl_mins
    )


    return {

        "day_mins": day_mins,

        "evening_mins": eve_mins,

        "night_mins": night_mins,

        "international_mins": intl_mins,

        "total_mins": total_mins,

        "day_calls":
            number(customer, "Day Calls"),

        "evening_calls":
            number(customer, "Eve Calls"),

        "night_calls":
            number(customer, "Night Calls"),

        "international_calls":
            number(customer, "Intl Calls"),

        "total_calls":
            number(customer, "total_calls"),

        "voicemail_messages":
            number(customer, "VMail Message"),

        "customer_service_calls":
            number(customer, "CustServ Calls"),

        "day_charge":
            number(customer, "Day Charge"),

        "evening_charge":
            number(customer, "Eve Charge"),

        "night_charge":
            number(customer, "Night Charge"),

        "international_charge":
            number(customer, "Intl Charge"),

        "total_charge":
            number(customer, "total_charge"),

        "charge_per_min":
            number(customer, "charge_per_min"),

        "avg_mins_per_call":
            number(customer, "avg_mins_per_call"),

        "calls_per_day":
            number(customer, "calls_per_day"),

        "day_mins_share":
            number(customer, "day_mins_share"),

        "eve_mins_share":
            number(customer, "eve_mins_share"),

        "night_mins_share":
            number(customer, "night_mins_share"),

        "intl_mins_share":
            number(customer, "intl_mins_share"),

        "peak_period_share":
            number(customer, "peak_period_share"),

        "usage_time_std":
            number(customer, "usage_time_std"),

        "dominant_usage_period":
            str(
                customer.get(
                    "dominant_usage_period",
                    ""
                )
            )

    }


# ============================================================
# CALCULATE PLAN SCORE
# ============================================================

def calculate_score(
    customer,
    plan
):

    day_usage = number(
        customer,
        "Day Mins"
    )

    eve_usage = number(
        customer,
        "Eve Mins"
    )

    night_usage = number(
        customer,
        "Night Mins"
    )

    intl_usage = number(
        customer,
        "Intl Mins"
    )


    day_allowance = number(
        plan,
        "Day_Allowance_Mins"
    )

    eve_allowance = number(
        plan,
        "Evening_Allowance_Mins"
    )

    night_allowance = number(
        plan,
        "Night_Allowance_Mins"
    )

    intl_allowance = number(
        plan,
        "International_Allowance_Mins"
    )


    # --------------------------------------------------------
    # COVERAGE
    # --------------------------------------------------------

    day_coverage = min(
        day_usage / max(day_allowance, 1),
        1
    )

    eve_coverage = min(
        eve_usage / max(eve_allowance, 1),
        1
    )

    night_coverage = min(
        night_usage / max(night_allowance, 1),
        1
    )

    intl_coverage = min(
        intl_usage / max(intl_allowance, 1),
        1
    )


    coverage_score = (

        day_coverage * 0.30

        + eve_coverage * 0.20

        + night_coverage * 0.30

        + intl_coverage * 0.20

    ) * 100


    # --------------------------------------------------------
    # EXCESS USAGE PENALTY
    # --------------------------------------------------------

    excess = 0


    if day_usage > day_allowance:

        excess += (
            day_usage - day_allowance
        )


    if eve_usage > eve_allowance:

        excess += (
            eve_usage - eve_allowance
        )


    if night_usage > night_allowance:

        excess += (
            night_usage - night_allowance
        )


    if intl_usage > intl_allowance:

        excess += (
            intl_usage - intl_allowance
        )


    excess_penalty = min(
        excess * 0.10,
        40
    )


    # --------------------------------------------------------
    # PRICE
    # --------------------------------------------------------

    monthly_price = number(
        plan,
        "Monthly_Price"
    )


    price_score = max(
        0,
        100 - monthly_price / 10
    )


    # --------------------------------------------------------
    # CLUSTER BONUS
    # --------------------------------------------------------

    customer_cluster = int(
        number(
            customer,
            "Cluster"
        )
    )


    plan_cluster = int(
        number(
            plan,
            "Cluster"
        )
    )


    cluster_bonus = (

        10
        if customer_cluster == plan_cluster
        else 0

    )


    # --------------------------------------------------------
    # FINAL SCORE
    # --------------------------------------------------------

    score = (

        coverage_score * 0.70

        + price_score * 0.30

        + cluster_bonus

        - excess_penalty

    )


    return round(
        max(
            0,
            min(score, 100)
        ),
        2
    )


# ============================================================
# RECOMMENDATION REASONS
# ============================================================

def get_reasons(
    customer,
    plan
):

    reasons = []


    if (
        number(customer, "Day Mins")
        <=
        number(
            plan,
            "Day_Allowance_Mins"
        )
    ):

        reasons.append(
            "Day usage covered"
        )


    if (
        number(customer, "Eve Mins")
        <=
        number(
            plan,
            "Evening_Allowance_Mins"
        )
    ):

        reasons.append(
            "Evening usage covered"
        )


    if (
        number(customer, "Night Mins")
        <=
        number(
            plan,
            "Night_Allowance_Mins"
        )
    ):

        reasons.append(
            "Night usage covered"
        )


    if (
        number(customer, "Intl Mins")
        <=
        number(
            plan,
            "International_Allowance_Mins"
        )
    ):

        reasons.append(
            "International usage covered"
        )


    if not reasons:

        reasons.append(
            "Plan requires higher allowance"
        )


    return reasons


# ============================================================
# FORMAT PLAN
# ============================================================

def format_plan(
    customer,
    plan,
    score,
    rank
):

    return {

        "rank":
            rank,

        "plan_id":
            str(
                plan["Plan_ID"]
            ),

        "plan_name":
            str(
                plan.get(
                    "Plan_Level",
                    "Tariff Plan"
                )
            ),

        "name":
            str(
                plan.get(
                    "Plan_Level",
                    "Tariff Plan"
                )
            ),

        "plan_level":
            str(
                plan.get(
                    "Plan_Level",
                    "Tariff Plan"
                )
            ),

        "monthly_price":
            number(
                plan,
                "Monthly_Price"
            ),

        "monthly_cost":
            number(
                plan,
                "Monthly_Price"
            ),

        "price":
            number(
                plan,
                "Monthly_Price"
            ),

        "cluster":
            int(
                number(
                    plan,
                    "Cluster"
                )
            ),

        "day_allowance":
            number(
                plan,
                "Day_Allowance_Mins"
            ),

        "day_mins":
            number(
                plan,
                "Day_Allowance_Mins"
            ),

        "day_minutes":
            number(
                plan,
                "Day_Allowance_Mins"
            ),

        "evening_allowance":
            number(
                plan,
                "Evening_Allowance_Mins"
            ),

        "eve_mins":
            number(
                plan,
                "Evening_Allowance_Mins"
            ),

        "evening_minutes":
            number(
                plan,
                "Evening_Allowance_Mins"
            ),

        "night_allowance":
            number(
                plan,
                "Night_Allowance_Mins"
            ),

        "night_mins":
            number(
                plan,
                "Night_Allowance_Mins"
            ),

        "night_minutes":
            number(
                plan,
                "Night_Allowance_Mins"
            ),

        "international_allowance":
            number(
                plan,
                "International_Allowance_Mins"
            ),

        "intl_mins":
            number(
                plan,
                "International_Allowance_Mins"
            ),

        "international_minutes":
            number(
                plan,
                "International_Allowance_Mins"
            ),

        "target_total_calls":
            number(
                plan,
                "Target_Total_Calls"
            ),

        "suitability_score":
            score,

        "score":
            score,

        "reasons":
            get_reasons(
                customer,
                plan
            )

    }


# ============================================================
# MAIN API
# ============================================================

@router.get("/{phone_number}")
def get_recommendations(
    phone_number: str
):

    customer = load_customer(
        phone_number
    )

    plans = load_plans()


    # --------------------------------------------------------
    # IMPORTANT:
    # Your project must contain exactly 25 plans.
    # --------------------------------------------------------

    if len(plans) != 25:

        raise HTTPException(
            status_code=500,
            detail=(
                f"Expected 25 tariff plans, "
                f"but found {len(plans)}."
            )
        )


    # --------------------------------------------------------
    # CUSTOMER CLUSTER
    # --------------------------------------------------------

    cluster = int(
        number(
            customer,
            "Cluster"
        )
    )


    # --------------------------------------------------------
    # SCORE ALL 25 REAL PLANS
    # --------------------------------------------------------

    scored_plans = []


    for _, plan in plans.iterrows():

        score = calculate_score(
            customer,
            plan
        )


        scored_plans.append(
            (plan, score)
        )


    # --------------------------------------------------------
    # SORT
    # --------------------------------------------------------

    scored_plans.sort(
        key=lambda item:
            item[1],
        reverse=True
    )


    # --------------------------------------------------------
    # FORMAT ALL 25
    # --------------------------------------------------------

    all_plans = []


    for index, (
        plan,
        score
    ) in enumerate(
        scored_plans,
        start=1
    ):

        all_plans.append(
            format_plan(
                customer,
                plan,
                score,
                index
            )
        )


    # --------------------------------------------------------
    # TOP 3
    # --------------------------------------------------------

    recommendations = (
        all_plans[:3]
    )


    # --------------------------------------------------------
    # FINAL RESPONSE
    # --------------------------------------------------------

    return {

        "phone_number":
            str(phone_number),

        "cluster":
            cluster,

        "customer_usage":
            get_usage(customer),

        "total_plans":
            len(all_plans),

        "recommendations":
            recommendations,

        "all_plans":
            all_plans

    }