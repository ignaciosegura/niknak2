# "Test your speakers": completion checklist

QA test for the finished site. The project is complete when every box is ticked on the real site. The items come from [llms.txt](../src/test-your-speakers/llms.txt); when that file changes, update this list too.

## Purpose and language
- [ ] The site presents itself as a simple tool to find the limitations and possible flaws of speakers and headphones, mainly the speakers built into computers and similar devices.
- [ ] A visitor with no technical knowledge of audio or acoustics can understand every screen.
- [ ] Frequency, Hz and kHz are explained in plain words wherever they appear.
- [ ] The site is credited to Nik Nak Studio.

## Volume check
- [ ] Plays a series of notes from very low to very high.
- [ ] The visitor can adjust the volume and try again.
- [ ] Asks for a level that is clearly heard but not unpleasant.

## Sweep
- [ ] One continuous, slowly rising sound, from below 20 Hz to a bit above 20 kHz.
- [ ] The visitor clicks when they start hearing it and again when they stop.
- [ ] Tells the visitor to leave the volume as set in the volume check, because turning it up can hurt their ears or damage small speakers.

## Result
- [ ] Shows the range marked by the two clicks.
- [ ] Says the test assumes perfect hearing, so the result depends on both the gear and the listener.
- [ ] A bit short of the full range: says this is usually expected.
- [ ] Says very few adults hear up to 20 kHz, so falling short at the high end is common even with good gear.
- [ ] Says missing the deepest sounds is normal: most standalone speakers have a decent range, but very few produce audible sound below 50 Hz.
- [ ] Much of the range missing: says there may be a problem, and to have another person test the same gear first.
- [ ] Says it is normal to hear fewer high sounds with age.
- [ ] A gap (sound disappears and comes back): says the gear is probably damaged.
- [ ] With speakers and a gap: says to move to another spot and test again before concluding they are damaged.
- [ ] Gives a recommendation for each case: short, much missing, gap. (Texts still to be written.)

## Possible outcomes (each needs its recommendation)
1. Full range heard, no gap.
2. A bit short at the low end only.
3. A bit short at the high end only.
4. A bit short at both ends.
5. Much of the low end missing.
6. Much of the high end missing.
7. Much missing at both ends.
8. A gap, with the rest of the range fine.
9. A gap, and part of the range missing too.
10. No result: no click at all (nothing heard).
11. No result: only one click (the second never came).

Still to decide: where "a bit short" becomes "much missing" (in Hz, for each end), and how the visitor reports a gap.

## Limits of the test
- [ ] Says it is a check by ear, not a professional measurement.
- [ ] Says it does not replace a hearing test by a health professional.
- [ ] Says not noticing a gap does not prove there is none.

## Release
- [ ] `llms.txt` (subsite and main) matches the finished site.
- [ ] The address is https://niknakstudio.com/test-your-speakers/.
