#!/usr/bin/env python3
"""Unit-tested accounting diagnostics for Adams (2008) Umma §§5.1,7.1-7.2,7.9.
This DOES NOT estimate total cultivated area or revise any Tolkien baseline.
"""
from decimal import Decimal as D

PROVINCE_HA = D("2000") * D("100")
DOMAIN_CROPPED_HA = D("4984")
DOMAIN_FALLOW_HA = D("4984")
ALLOTMENT_HA = D("4318")
PRINTED_RECORDED_HA = D("127") * D("100")

def cases():
    return {
        "domain_cropped": DOMAIN_CROPPED_HA,
        "domain_plus_allotment_cropped": DOMAIN_CROPPED_HA + ALLOTMENT_HA,
        "adams_printed_in_use": PRINTED_RECORDED_HA,
        "literal_all_three": DOMAIN_CROPPED_HA + DOMAIN_FALLOW_HA + ALLOTMENT_HA,
    }

def validate():
    a = cases()
    assert a["domain_cropped"] == D("4984")
    assert a["domain_plus_allotment_cropped"] == D("9302")
    assert a["adams_printed_in_use"] == D("12700")
    assert a["literal_all_three"] == D("14286")
    assert a["literal_all_three"] - a["adams_printed_in_use"] == D("1586")
    assert a["domain_cropped"] / PROVINCE_HA * 100 == D("2.492")
    assert a["domain_plus_allotment_cropped"] / PROVINCE_HA * 100 == D("4.651")
    assert a["adams_printed_in_use"] / PROVINCE_HA * 100 == D("6.350")
    assert a["literal_all_three"] / PROVINCE_HA * 100 == D("7.143")
    # Crucial negative test: the printed 'in use' number is NOT the literal sum.
    assert a["adams_printed_in_use"] != a["literal_all_three"]
    # Fallow must not be silently counted as annually harvested barley.
    assert a["domain_plus_allotment_cropped"] < a["literal_all_three"]
    return a

if __name__ == "__main__":
    for label, hectares in validate().items():
        print(f"{label}: {hectares} ha, {hectares / PROVINCE_HA * 100:.3f}%")
    print("PASS: category accounting only; no total cultivation or SA3429 inference")
