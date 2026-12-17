"""DG317 kid-safe headline filter (added 2026-12-16).
Every robot that shows headlines runs them through ok() first, so the site only shows car + racing news
a kid could read. Blocks crime and violence (murder, shootings, assaults, arrests, deadly road crashes...).
Crashes, accidents (plane crashes too) and passings ARE shown when they're about racing / car-world people
(Dec 16 rule). Murders, sex stories and other salacious stuff are never shown, whoever it's about.

To block a new word: add it to CRIME or ROAD below. To test a headline:  python scripts/kid_safe.py "headline here"
Standard library only."""
import re, sys

# crime, violence and anything salacious: NEVER shown, no matter who it's about
CRIME = re.compile(r"\b(murder\w*|homicide|manslaughter|slay\w*|slain|stab(?:s|bed|bing)?|shoot(?:s|er|ers|ing|ings|out)?|shot (?:dead|and|at|in)|guns?|gunm[ae]n|gunfire|gunshots?|gunpoint|"
                   r"firearm|rap(?:e|ed|ist)|sexual\w*|sex\b|sexting|molest\w*|assault\w*|abus\w*|kidnap\w*|abduct\w*|hostage|terror\w*|massacre|"
                   r"suicide|self-harm|overdose|strangl\w*|beat(?:en|ing) (?:to death|up)|girlfriend|boyfriend|ex-wife|ex-husband|domestic violence|"
                   r"arrest\w*|indict\w*|charged with|accused of|pleads? (?:not )?guilty|convicted|sentenced|prison|jail\w*|inmate|"
                   r"police|cops?\b|sheriff|manhunt|fugitive|crime\w*|criminal|felon\w*|gang\w*|carjack\w*|robber\w*|burglar\w*|"
                   r"road rage|drunk[- ]driv\w*|\bdui\b|\bdwi\b|hit[- ]and[- ]run|body found|bodies|corpse|graphic video|gruesome|horrific|"
                   r"nude|naked|topless|porn\w*|onlyfans|escort|stripper|lingerie|bikini|racy|steamy|raunchy|x-rated|explicit|affair with|"
                   r"extramarital|cheat(?:s|ed|ing) on|mistress|love child|sex tape|leaked (?:photos|video))\b", re.I)
# crashes / accidents / deaths: OK only when it's about racing or car-world people (a racer's plane crash, a driver
# hurt at the track) - not random road tragedies like "deadly 4-car crash in Merritt Island"
ACCIDENT = re.compile(r"\b(kill(?:s|ed|ing)?|fatal\w*|deadly|lethal|dies|died|dead\b|death|crash\w*|wreck\w*|collision\w*|accident\w*|pile-?up|"
                      r"injur\w*|hospitali[sz]ed|critical condition|pedestrians?)\b", re.I)
RACE_WORLD = re.compile(r"\b(rac(?:ing|er|ers|e car|e team|e track)|nascar|indycar|indy 500|formula (?:1|one|e|2|3)|\bf1\b|nhra|imsa|le mans|daytona|motogp|"
                        r"rally|motorsports?|speedway|raceway|circuit|grand prix|champion\w*|hall of fame|crew chief|team owner|car owner|"
                        r"pit crew|pit road|drag (?:racer|racing|strip)|sprint car|midget|supercross|motocross|superbike|isle of man tt|tt races|"
                        r"dakar|baja|drift\w*|pikes peak|auto (?:executive|engineer|designer|pioneer)|car (?:designer|builder|collector)|automaker|"
                        r"hot rod|shelby|ferrari|porsche|test driver|stunt driver|land speed|automotive|motorcycl\\w*|stunt\\w*)\b", re.I)
# passing away with no accident: same rule - racing / car-world people only
PASSING = re.compile(r"\b(passes away|passed away|has passed|obituary|\brip\b|funeral|memorial service|mourn\w*|remembered|in memory)\b", re.I)

def why_blocked(title):
    t = title or ""
    m = CRIME.search(t)
    if m: return "crime/violence/salacious: " + m.group(0)
    m = ACCIDENT.search(t)
    if m and not RACE_WORLD.search(t): return "accident/death, not racing or car-world people: " + m.group(0)
    if PASSING.search(t) and not RACE_WORLD.search(t): return "passing, not racing/car related"
    return ""

def ok(title):
    return not why_blocked(title)

if __name__ == "__main__":
    for h in sys.argv[1:] or [
        "Man accused of killing his girlfriend at King of the Hammers",
        "Speeding Nissan ends with deadly 4-car crash in Merritt Island",
        "Nathan Leftenant, co-founder of Cameo, dies at 73 after serious illness",
        "Former NASCAR champion passes away at 81",
        "Ford recalls 700,000 SUVs over carbon monoxide risk linked to two deaths",
        "Bell pounces late to open The Chase with Darlington win",
        "Former NASCAR driver Greg Biffle among seven killed in plane crash",
        "IndyCar driver injured in Texas crash, released from hospital",
        "Race car driver caught in sex scandal",
    ]:
        w = why_blocked(h); print(("BLOCK  " + w.ljust(40) if w else "ok     " + " " * 40) + " | " + h)
