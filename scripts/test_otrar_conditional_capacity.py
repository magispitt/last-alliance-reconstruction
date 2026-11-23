#!/usr/bin/env python3
"""Reproduce Clarke et al. (2005) p. 387 Otrar *conditional* canal arithmetic.
Not a Second Age parameter estimator. Standard library only.
"""
from decimal import Decimal

FLOW_M3_S = Decimal("6")       # reported canal capacity, not annual delivered volume
EFFICIENCY = Decimal("0.30")  # author's assumed irrigation efficiency
DEMAND_L_S_HA = Decimal("0.88")  # author's assumed crop water demand
CEREAL_KCAL_KG = Decimal("3500")  # author's conversion
KCAL_PERSON_DAY = Decimal("2200")  # author's modern requirement
DAYS_YEAR = Decimal("365")


def capacity_hectares(flow=FLOW_M3_S, efficiency=EFFICIENCY, demand_l_s_ha=DEMAND_L_S_HA):
    if flow < 0 or not 0 <= efficiency <= 1 or demand_l_s_ha <= 0:
        raise ValueError("Invalid hydrological inputs")
    return flow * efficiency * Decimal(1000) / demand_l_s_ha


def gross_calorie_people(cereal_tonnes, kcal_kg=CEREAL_KCAL_KG, kcal_day=KCAL_PERSON_DAY):
    if cereal_tonnes < 0 or kcal_kg <= 0 or kcal_day <= 0:
        raise ValueError("Invalid calorie inputs")
    return Decimal(cereal_tonnes) * 1000 * kcal_kg / (kcal_day * DAYS_YEAR)


def test():
    area = capacity_hectares()
    assert abs(area - Decimal("2045")) < 1, area
    assert capacity_hectares(flow=Decimal("0")) == 0
    assert gross_calorie_people(1000) > 4358
    assert gross_calorie_people(1000) < 4359
    assert gross_calorie_people(3000) == 3 * gross_calorie_people(1000)
    for invalid in (Decimal("-1"),):
        try:
            capacity_hectares(flow=invalid)
        except ValueError:
            pass
        else:
            raise AssertionError("Negative flow must be rejected")
    print("PASS: Otrar conditional area, calories, zero-flow, negative-flow checks")
    print("Serviceable hectares:", area)
    print("Gross hypothetical people at 1000 t:", gross_calorie_people(1000))
    print("Gross hypothetical people at 3000 t:", gross_calorie_people(3000))


if __name__ == "__main__":
    test()
