"""Mighty Empires 1990 campaign calendar skeleton, pp.16,35,61.
Phase order retained. No action, initiative or rule resolution is implemented here.
Winter phases are administrative steps, not individual months.
"""
from dataclasses import dataclass

CAMPAIGN_PHASES=("subsistence","scouting","movement","battle","siege","raze","reorganisation")
WINTER_PHASES=("autumn_equinox_magic","winter_quarters","events","revenue","diplomacy","recruitment","recovery","construction","baggage","deployment","espionage","spring_equinox_magic")

@dataclass(frozen=True)
class Calendar:
    year:int
    season:str="campaign"
    month:int|None=1
    phase_index:int=0

    def __post_init__(self):
        if type(self.year) is not int or self.year<1: raise ValueError("Invalid year")
        if self.season not in ("campaign","winter"): raise ValueError("Invalid season")
        if self.season=="campaign":
            if type(self.month) is not int or not 1<=self.month<=6: raise ValueError("Invalid campaign month")
        elif self.month is not None: raise ValueError("Winter has no monthly index")
        if type(self.phase_index) is not int or not 0<=self.phase_index<len(self.phases): raise ValueError("Invalid phase")

    @property
    def phases(self): return CAMPAIGN_PHASES if self.season=="campaign" else WINTER_PHASES

    @property
    def phase(self): return self.phases[self.phase_index]

    def advance(self):
        if self.phase_index+1<len(self.phases):
            return Calendar(self.year,self.season,self.month,self.phase_index+1)
        if self.season=="winter":
            return Calendar(self.year+1)
        if self.month<6:
            return Calendar(self.year,"campaign",self.month+1)
        return Calendar(self.year,"winter",None)
