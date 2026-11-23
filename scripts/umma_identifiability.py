"""Source arithmetic only: Adams 2008 CDLJ §§5.1, 7.1–7.5, 7.19.
No historical transfer or replacement cultivated-land percentage is licensed.
"""
from decimal import Decimal as D

PROVINCE_HA = D('200000')  # estimated 2,000 square kilometres
CROPPED_DOMAIN_HA = D('4984')
FALLOW_DOMAIN_HA = D('4984')
ALLOTMENTS_HA = D('4318')
REPORTED_RECORDED_HA = D('12700')

def pct(area):
    return (area / PROVINCE_HA) * 100

def main():
    active_named = CROPPED_DOMAIN_HA + ALLOTMENTS_HA
    literal = active_named + FALLOW_DOMAIN_HA
    gap = literal - REPORTED_RECORDED_HA
    assert active_named == D('9302')
    assert literal == D('14286')
    assert gap == D('1586')
    assert pct(REPORTED_RECORDED_HA) == D('6.3500')
    assert pct(active_named) == D('4.65100')
    assert pct(literal) == D('7.14300')
    assert pct(gap) == D('0.79300')
    # Distinct mathematical examples, NOT historical estimates.
    for unrecorded in (D('0'), D('10000')):
        total_active = active_named + unrecorded
        assert total_active >= active_named
        print('ILLUSTRATIVE_ONLY', 'unrecorded_ha=', unrecorded,
              'total_active_ha=', total_active, 'share_pct=', pct(total_active))
    print('PASS: observed source arithmetic; 1,586 ha unresolved category gap')

if __name__ == '__main__':
    main()
