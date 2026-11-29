import unittest
from PIL import Image,ImageDraw
from build_idraluna_infrastructure import classify,segments
class InfrastructureTests(unittest.TestCase):
    def setUp(self):
        self.im=Image.new('RGB',(100,100),(211,229,139));self.a=(30,50);self.b=(72,50);self.d=42
    def test_no_ink(self):
        self.assertEqual(classify(self.im,self.a,self.b,self.d,'open','open')[:2],('NO_STRONG_SIGNAL_UNKNOWN','NO_STRONG_SIGNAL_UNKNOWN'))
    def test_river_and_road_distinct(self):
        draw=ImageDraw.Draw(self.im);draw.line(segments(self.a,self.b,self.d),fill=(24,129,138),width=4)
        self.assertEqual(classify(self.im,self.a,self.b,self.d,'open','open')[:2],('RIVER_INK_CANDIDATE','NO_STRONG_SIGNAL_UNKNOWN'))
        draw.line([self.a,self.b],fill=(30,30,30),width=3)
        self.assertEqual(classify(self.im,self.a,self.b,self.d,'open','open')[:2],('RIVER_INK_CANDIDATE','ROAD_INK_CANDIDATE'))
    def test_coast_not_river(self):
        ImageDraw.Draw(self.im).line(segments(self.a,self.b,self.d),fill=(24,129,138),width=4)
        self.assertEqual(classify(self.im,self.a,self.b,self.d,'water','open')[0],'COAST_OR_TERRAIN_REVIEW')
    def test_label_not_continuous_road(self):
        ImageDraw.Draw(self.im).rectangle((50,48,54,52),fill=(30,30,30))
        self.assertEqual(classify(self.im,self.a,self.b,self.d,'open','open')[1],'NO_STRONG_SIGNAL_UNKNOWN')
    def test_nonadjacent(self):
        with self.assertRaises(ValueError):segments(self.a,(90,50),self.d)
if __name__=='__main__':unittest.main()
