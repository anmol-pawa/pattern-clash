## Hint 1

Picture the parcels sliding left to close the gaps. Where does the next parcel you meet belong, and does working that out ever need a second array?

## Hint 2

Keep two positions: one that reads every slot from left to right, and one that marks the next place a parcel should land. The landing position never runs ahead of the reading one, so a copy only overwrites a slot you have already read.

## Hint 3

Copy each non-zero tag to the landing position and move it forward. When the reading pass ends, every position from the landing position to the end still holds old values: set each one to 0.
