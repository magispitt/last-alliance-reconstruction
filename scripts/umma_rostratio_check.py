"""Rost (2020) §5.1.3 arithmetic against Adams (2008) §§7.1-7.2.
Unit conversion is illustrative; not a Middle-earth cultivated-area estimate.
"""
from decimal import Decimal as D

bur=D('2249'); iku=D('15'); bur_ha=D('6.48'); ha_per_iku=bur_ha/D('18')
area=(bur+iku/D('18'))*bur_ha
sum_rounded=D('4984')*2+D('4318')
assert bur+iku/D('18') == D('2249.833333333333333333333333')
assert abs(area-D('14578.92')) < D('0.01')
assert sum_rounded==D('14286')
print('Rost 2249 bur 15 iku at 6.48 ha/bur:',area,'ha')
print('Adams rounded categories sum:',sum_rounded,'ha')
print('difference from 12700:',area-D('12700'),'ha')
print('difference Rost-converted vs Adams category sum:',area-sum_rounded,'ha')
print('PASS: arithmetic only; conversion and reported estimates not harmonized')
