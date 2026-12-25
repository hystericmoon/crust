# k1,k2,k3 = the three parts' colours
def p(d,k,extra=''):return f'<path d="{d}" fill="var(--k{k})"{extra}/>'
def rnd(d,k,r):return f'<path d="{d}" fill="var(--k{k})" stroke="var(--k{k})" stroke-width="{r}" stroke-linejoin="round"/>'
M={
'A1':p('M46 8v84a42 42 0 0 1 0-84z',1)+p('M53 8h18a23 23 0 0 1 0 46H53z',2)+p('M53 61a39 31 0 0 1 39 31H53z',3),
# open c: a half ring, so the c reads
'A2':p('M46 8v25a17 17 0 0 0 0 34v25a42 42 0 0 1 0-84z',1)+p('M53 8h16a23 23 0 0 1 0 46H53z',2)+p('M53 61h12l27 31H53z',3),
# soft: rounded corners all round
'A3':rnd('M42 13v74a37 37 0 0 1 0-74z',1,9)+rnd('M57 13h14a18 18 0 0 1 0 36H57z',2,9)+rnd('M57 65a31 23 0 0 1 30 22H57z',3,9),
# quarters: four pieces on a grid
'A4':p('M46.500 8v38.500H8A38.500 38.500 0 0 1 46.500 8z',1)+p('M46.500 92V53.500H8A38.500 38.500 0 0 0 46.500 92z',1)+p('M53.500 8h19.300a19.250 19.250 0 0 1 0 38.500H53.500z',2)+p('M53.500 53.500A38.500 38.500 0 0 1 92 92H53.500z',3),
# one line: c runs into R
'A5':'<g fill="none" stroke-width="17"><path d="M48 16.500H42a33.500 33.500 0 0 0 0 67H48" stroke="var(--k1)"/><path d="M57 92V16.500H70a17.500 17.500 0 0 1 0 35H57" stroke="var(--k2)"/></g>'+p('M69 60h9l14 32H73z',3),
# coin: the letters cut out of a full circle
'A6':p('M46 5.200v89.600a45 45 0 0 1 0-89.600z',1)+p('M53 5.100A45 45 0 0 1 90.500 30 22 22 0 0 1 72 53H53z',2)+p('M53 60h16a38 38 0 0 1 16 18.300A45 45 0 0 1 53 94.900z',3),
'C1':p('M36 8h56L66 34H36z',2)+p('M29 11v78L8 68V32z',1)+p('M36 92h56L66 66H36z',3),
# two strips, one fold
'C2':p('M36 8h56L66 34H36V46.500H8V36z',2)+p('M36 92h56L66 66H36V53.500H8V64z',3),
# soft corners
'C3':rnd('M42 14h40L64 30H42z',2,10)+rnd('M25 20v60L13 67V33z',1,10)+rnd('M42 86h40L64 70H42z',3,10),
# hexagon c
'C4':p('M52 5 88 26 66 38.700 52 30.600z',2)+p('M45 5v25.600L33 37.500v25L45 69.400V95L10 74.700V25.300z',1)+p('M52 95 88 74 66 61.300 52 69.400z',3),
# ribbon: overlapping parallelograms, no gaps
'C5':p('M34 8h58L70 34H34z',2)+p('M34 8v84L8 66V34z',1)+p('M34 92h58L70 66H34z',3),
# A x C: the cR with folded corners
'C6':p('M46 8v84H32L8 68V32L32 8z',1)+p('M53 8h25l14 14v18L78 54H53z',2)+p('M53 61h13l26 31H53z',3),
}
