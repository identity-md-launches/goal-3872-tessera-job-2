# Fresh R4 / candidate measurements

Every row matches all non-timing reference fields. Timing is median of five calls after two warmups; parity rows include 600 validations. Steps on exhaustion include the refused charge and do not give decision cost.

| Row | Input | Order | Limit | R4 steps | R5 steps | R4 median ms | R5 median ms |
|---:|---|---|---:|---|---|---:|---:|
| 0 | diamondChain {"count":1} | original | 10000000 | 188 | 278 | 1.286100 | 0.883030 |
| 1 | diamondChain {"count":1} | shuffle | 10000000 | 188 | 278 | 0.796513 | 0.734329 |
| 2 | diamondChain {"count":2} | original | 10000000 | 521 | 650 | 1.063870 | 1.282968 |
| 3 | diamondChain {"count":2} | shuffle | 10000000 | 521 | 650 | 1.072606 | 1.154868 |
| 4 | diamondChain {"count":3} | original | 10000000 | 1308 | 1476 | 1.153898 | 1.223961 |
| 5 | diamondChain {"count":3} | shuffle | 10000000 | 1308 | 1476 | 1.164509 | 1.132584 |
| 6 | diamondChain {"count":4} | original | 10000000 | 3447 | 3654 | 1.809815 | 1.793718 |
| 7 | diamondChain {"count":4} | shuffle | 10000000 | 3447 | 3654 | 2.118863 | 1.518345 |
| 8 | diamondChain {"count":5} | original | 10000000 | 10306 | 10552 | 3.151353 | 2.509653 |
| 9 | diamondChain {"count":5} | shuffle | 10000000 | 10306 | 10552 | 2.770884 | 2.395587 |
| 10 | diamondChain {"count":6} | original | 10000000 | 35533 | 35818 | 7.072312 | 5.345630 |
| 11 | diamondChain {"count":6} | shuffle | 10000000 | 35533 | 35818 | 5.077192 | 5.858115 |
| 12 | diamondChain {"count":7} | original | 10000000 | 136984 | 137308 | 15.738052 | 15.543697 |
| 13 | diamondChain {"count":7} | shuffle | 10000000 | 136984 | 137308 | 19.401446 | 15.267909 |
| 14 | diamondChain {"count":8} | original | 10000000 | 565283 | 565646 | 37.266392 | 40.704567 |
| 15 | diamondChain {"count":8} | shuffle | 10000000 | 565283 | 565646 | 40.243719 | 38.625937 |
| 16 | diamondChain {"count":9} | original | 10000000 | 2414190 | 2414592 | 127.154167 | 121.885186 |
| 17 | diamondChain {"count":9} | shuffle | 10000000 | 2414190 | 2414592 | 125.862986 | 126.518431 |
| 18 | diamondChain {"count":10} | original | 10000000 | >10000000 (requested 10000002) | >10000000 (requested 10000003) | 555.088523 | 563.272143 |
| 19 | diamondChain {"count":10} | shuffle | 10000000 | >10000000 (requested 10000008) | >10000000 (requested 10000003) | 549.718089 | 565.125017 |
| 20 | diamondChain {"count":11} | original | 10000000 | >10000000 (requested 10000004) | >10000000 (requested 10000007) | 531.044743 | 548.901927 |
| 21 | diamondChain {"count":11} | shuffle | 10000000 | >10000000 (requested 10000004) | >10000000 (requested 10000007) | 566.386550 | 570.294525 |
| 22 | diamondChain {"count":12} | original | 10000000 | >10000000 (requested 10000004) | >10000000 (requested 10000007) | 565.514605 | 578.649606 |
| 23 | diamondChain {"count":12} | shuffle | 10000000 | >10000000 (requested 10000004) | >10000000 (requested 10000007) | 585.191599 | 566.158053 |
| 24 | interlocked {"holes":1,"pigeons":2} | original | 10000000 | 8 | 39 | 0.082550 | 0.099738 |
| 25 | interlocked {"holes":1,"pigeons":2} | shuffle | 10000000 | 8 | 39 | 0.065279 | 0.070820 |
| 26 | interlocked {"holes":2,"pigeons":3} | original | 10000000 | 426 | 518 | 0.300368 | 0.348743 |
| 27 | interlocked {"holes":2,"pigeons":3} | shuffle | 10000000 | 422 | 518 | 0.285343 | 0.316001 |
| 28 | interlocked {"holes":2,"pigeons":2} | original | 10000000 | 154 | 203 | 0.168060 | 0.182814 |
| 29 | interlocked {"holes":2,"pigeons":2} | shuffle | 10000000 | 176 | 203 | 0.186823 | 0.175881 |
| 30 | interlocked {"holes":3,"pigeons":4} | original | 10000000 | 2096 | 2313 | 0.909371 | 0.927020 |
| 31 | interlocked {"holes":3,"pigeons":4} | shuffle | 10000000 | 2110 | 2313 | 0.891660 | 0.807679 |
| 32 | interlocked {"holes":3,"pigeons":3} | original | 10000000 | 994 | 1129 | 0.513424 | 0.463720 |
| 33 | interlocked {"holes":3,"pigeons":3} | shuffle | 10000000 | 903 | 1129 | 0.521817 | 0.488512 |
| 34 | interlocked {"holes":4,"pigeons":5} | original | 10000000 | 12202 | 12622 | 4.077202 | 2.078946 |
| 35 | interlocked {"holes":4,"pigeons":5} | shuffle | 10000000 | 12092 | 12622 | 3.813921 | 2.175382 |
| 36 | interlocked {"holes":4,"pigeons":4} | original | 10000000 | 3786 | 4073 | 1.333807 | 0.910195 |
| 37 | interlocked {"holes":4,"pigeons":4} | shuffle | 10000000 | 3277 | 4073 | 0.875469 | 0.912794 |
| 38 | interlocked {"holes":5,"pigeons":6} | original | 10000000 | 170105 | 170824 | 11.028661 | 9.825807 |
| 39 | interlocked {"holes":5,"pigeons":6} | shuffle | 10000000 | 169645 | 170824 | 10.836357 | 10.217547 |
| 40 | interlocked {"holes":5,"pigeons":5} | original | 10000000 | 10830 | 11353 | 1.899851 | 1.777401 |
| 41 | interlocked {"holes":5,"pigeons":5} | shuffle | 10000000 | 7944 | 11353 | 1.500218 | 1.622279 |
| 42 | interlocked {"holes":6,"pigeons":7} | original | 10000000 | 5807286 | 5808418 | 197.120853 | 197.087840 |
| 43 | interlocked {"holes":6,"pigeons":7} | shuffle | 10000000 | 5806853 | 5808418 | 197.674022 | 188.980942 |
| 44 | interlocked {"holes":6,"pigeons":6} | original | 10000000 | 25896 | 26757 | 2.984758 | 5.408381 |
| 45 | interlocked {"holes":6,"pigeons":6} | shuffle | 10000000 | 19006 | 26757 | 2.492255 | 4.975761 |
| 46 | interlocked {"holes":7,"pigeons":8} | original | 10000000 | >10000000 (requested 10000005) | >10000000 (requested 10000004) | 272.044595 | 273.353368 |
| 47 | interlocked {"holes":7,"pigeons":8} | shuffle | 10000000 | >10000000 (requested 10000006) | >10000000 (requested 10000004) | 282.541226 | 266.145512 |
| 48 | interlocked {"holes":7,"pigeons":7} | original | 10000000 | 54685 | 56004 | 6.146091 | 5.375740 |
| 49 | interlocked {"holes":7,"pigeons":7} | shuffle | 10000000 | 35691 | 56004 | 4.254235 | 10.982280 |
| 50 | interlocked {"holes":8,"pigeons":9} | original | 10000000 | >10000000 (requested 10000007) | >10000000 (requested 10000005) | 254.469775 | 251.318910 |
| 51 | interlocked {"holes":8,"pigeons":9} | shuffle | 10000000 | >10000000 (requested 10000003) | >10000000 (requested 10000005) | 257.688676 | 285.475291 |
| 52 | interlocked {"holes":8,"pigeons":8} | original | 10000000 | 105348 | 107263 | 11.836067 | 11.205629 |
| 53 | interlocked {"holes":8,"pigeons":8} | shuffle | 10000000 | 67257 | 107263 | 7.681799 | 10.833162 |
| 54 | unrelated {"count":32} | original | 10000000 | 640 | 1408 | 1.812892 | 1.569332 |
| 55 | unrelated {"count":32} | original | 1600 | 640 | 1408 | 1.262291 | 1.453795 |
| 56 | unrelated {"count":32} | shuffle | 10000000 | 640 | 1408 | 1.246668 | 1.302281 |
| 57 | unrelated {"count":32} | shuffle | 1600 | 640 | 1408 | 1.174679 | 1.370532 |
| 58 | unrelated {"count":256} | original | 10000000 | 5120 | 11264 | 10.997986 | 11.404519 |
| 59 | unrelated {"count":256} | original | 12800 | 5120 | 11264 | 11.558706 | 10.299493 |
| 60 | unrelated {"count":256} | shuffle | 10000000 | 5120 | 11264 | 10.151704 | 10.738609 |
| 61 | unrelated {"count":256} | shuffle | 12800 | 5120 | 11264 | 10.165743 | 10.049674 |
| 62 | boundary {"name":"accepted"} | original | 10000000 | 80 | 176 | 0.156848 | 0.174223 |
| 63 | boundary {"name":"accepted"} | original | 1 | >1 (requested 2) | >1 (requested 2) | 0.157423 | 0.151979 |
| 64 | boundary {"name":"accepted"} | original | 79 | >79 (requested 80) | >79 (requested 80) | 0.252675 | 0.172617 |
| 65 | boundary {"name":"accepted"} | original | 80 | 80 | >80 (requested 82) | 0.220032 | 0.169997 |
| 66 | boundary {"name":"accepted"} | original | 81 | 80 | >81 (requested 82) | 0.178374 | 0.185944 |
| 67 | boundary {"name":"accepted"} | shuffle | 10000000 | 80 | 176 | 0.205981 | 0.172418 |
| 68 | boundary {"name":"accepted"} | shuffle | 1 | >1 (requested 2) | >1 (requested 2) | 0.177343 | 0.162207 |
| 69 | boundary {"name":"accepted"} | shuffle | 79 | >79 (requested 80) | >79 (requested 80) | 0.218517 | 0.161887 |
| 70 | boundary {"name":"accepted"} | shuffle | 80 | 80 | >80 (requested 82) | 0.166357 | 0.163837 |
| 71 | boundary {"name":"accepted"} | shuffle | 81 | 80 | >81 (requested 82) | 0.183697 | 0.162351 |
| 72 | boundary {"name":"search"} | original | 10000000 | 426 | 518 | 0.256008 | 0.306793 |
| 73 | boundary {"name":"search"} | original | 1 | >1 (requested 2) | >1 (requested 3) | 0.132993 | 0.134261 |
| 74 | boundary {"name":"search"} | original | 421 | >421 (requested 424) | >421 (requested 423) | 0.312962 | 0.252748 |
| 75 | boundary {"name":"search"} | original | 422 | >422 (requested 424) | >422 (requested 423) | 0.300382 | 0.253319 |
| 76 | boundary {"name":"search"} | original | 423 | >423 (requested 424) | >423 (requested 425) | 0.284031 | 0.252403 |
| 77 | boundary {"name":"search"} | original | 425 | >425 (requested 426) | >425 (requested 428) | 0.302704 | 0.247374 |
| 78 | boundary {"name":"search"} | original | 426 | 426 | >426 (requested 428) | 0.239714 | 0.232654 |
| 79 | boundary {"name":"search"} | original | 427 | 426 | >427 (requested 428) | 0.251064 | 0.232780 |
| 80 | boundary {"name":"search"} | shuffle | 10000000 | 422 | 518 | 0.232901 | 0.243653 |
| 81 | boundary {"name":"search"} | shuffle | 1 | >1 (requested 2) | >1 (requested 3) | 0.125886 | 0.143069 |
| 82 | boundary {"name":"search"} | shuffle | 421 | >421 (requested 422) | >421 (requested 423) | 0.401394 | 0.233483 |
| 83 | boundary {"name":"search"} | shuffle | 422 | 422 | >422 (requested 423) | 0.227480 | 0.225050 |
| 84 | boundary {"name":"search"} | shuffle | 423 | 422 | >423 (requested 425) | 0.237570 | 0.264582 |
| 85 | boundary {"name":"search"} | shuffle | 425 | 422 | >425 (requested 428) | 0.369771 | 0.246171 |
| 86 | boundary {"name":"search"} | shuffle | 426 | 422 | >426 (requested 428) | 0.367098 | 0.236286 |
| 87 | boundary {"name":"search"} | shuffle | 427 | 422 | >427 (requested 428) | 0.406860 | 0.228359 |
| 88 | boundary {"name":"explanation"} | original | 10000000 | 521 | 650 | 0.511011 | 0.324455 |
| 89 | boundary {"name":"explanation"} | original | 1 | >1 (requested 2) | >1 (requested 3) | 0.157255 | 0.164376 |
| 90 | boundary {"name":"explanation"} | original | 520 | >520 (requested 521) | >520 (requested 522) | 0.407655 | 0.353981 |
| 91 | boundary {"name":"explanation"} | original | 521 | 521 | >521 (requested 522) | 0.330001 | 0.327732 |
| 92 | boundary {"name":"explanation"} | original | 522 | 521 | >522 (requested 525) | 0.349958 | 0.381617 |
| 93 | boundary {"name":"explanation"} | shuffle | 10000000 | 521 | 650 | 0.466535 | 0.323345 |
| 94 | boundary {"name":"explanation"} | shuffle | 1 | >1 (requested 2) | >1 (requested 3) | 0.168886 | 0.166275 |
| 95 | boundary {"name":"explanation"} | shuffle | 520 | >520 (requested 521) | >520 (requested 522) | 0.383488 | 0.325162 |
| 96 | boundary {"name":"explanation"} | shuffle | 521 | 521 | >521 (requested 522) | 0.341474 | 0.327298 |
| 97 | boundary {"name":"explanation"} | shuffle | 522 | 521 | >522 (requested 525) | 0.311002 | 0.308194 |
| 98 | boundary {"name":"singles"} | original | 10000000 | 8 | 39 | 0.048042 | 0.052247 |
| 99 | boundary {"name":"singles"} | original | 1 | >1 (requested 2) | >1 (requested 2) | 0.061446 | 0.061971 |
| 100 | boundary {"name":"singles"} | original | 7 | >7 (requested 8) | >7 (requested 8) | 0.081350 | 0.070040 |
| 101 | boundary {"name":"singles"} | original | 8 | 8 | >8 (requested 9) | 0.047662 | 0.077082 |
| 102 | boundary {"name":"singles"} | original | 9 | 8 | >9 (requested 10) | 0.052976 | 0.070593 |
| 103 | boundary {"name":"singles"} | shuffle | 10000000 | 8 | 39 | 0.045847 | 0.063071 |
| 104 | boundary {"name":"singles"} | shuffle | 1 | >1 (requested 2) | >1 (requested 2) | 0.060067 | 0.061809 |
| 105 | boundary {"name":"singles"} | shuffle | 7 | >7 (requested 8) | >7 (requested 8) | 0.073126 | 0.060253 |
| 106 | boundary {"name":"singles"} | shuffle | 8 | 8 | >8 (requested 9) | 0.044555 | 0.068767 |
| 107 | boundary {"name":"singles"} | shuffle | 9 | 8 | >9 (requested 10) | 0.046458 | 0.068839 |
| 108 | boundary {"name":"derivation"} | original | 10000000 | 4 | 4 | 0.135526 | 0.193370 |
| 109 | boundary {"name":"derivation"} | original | 1 | >1 (requested 2) | >1 (requested 2) | 0.094460 | 0.098665 |
| 110 | boundary {"name":"derivation"} | original | 3 | >3 (requested 4) | >3 (requested 4) | 0.150387 | 0.097904 |
| 111 | boundary {"name":"derivation"} | original | 4 | 4 | 4 | 0.111950 | 0.103363 |
| 112 | boundary {"name":"derivation"} | original | 5 | 4 | 4 | 0.060289 | 0.067984 |
| 113 | boundary {"name":"derivation"} | shuffle | 10000000 | 4 | 4 | 0.087583 | 0.070731 |
| 114 | boundary {"name":"derivation"} | shuffle | 1 | >1 (requested 2) | >1 (requested 2) | 0.103158 | 0.100542 |
| 115 | boundary {"name":"derivation"} | shuffle | 3 | >3 (requested 4) | >3 (requested 4) | 0.102429 | 0.104645 |
| 116 | boundary {"name":"derivation"} | shuffle | 4 | 4 | 4 | 0.060828 | 0.086433 |
| 117 | boundary {"name":"derivation"} | shuffle | 5 | 4 | 4 | 0.058736 | 0.077893 |
| 118 | boundary {"name":"derivation forks"} | original | 10000000 | 11 | 11 | 0.087838 | 0.105945 |
| 119 | boundary {"name":"derivation forks"} | original | 1 | >1 (requested 2) | >1 (requested 2) | 0.120003 | 0.125926 |
| 120 | boundary {"name":"derivation forks"} | original | 10 | >10 (requested 11) | >10 (requested 11) | 0.130442 | 0.144231 |
| 121 | boundary {"name":"derivation forks"} | original | 11 | 11 | 11 | 0.084508 | 0.143422 |
| 122 | boundary {"name":"derivation forks"} | original | 12 | 11 | 11 | 0.083286 | 0.178606 |
| 123 | boundary {"name":"derivation forks"} | shuffle | 10000000 | 11 | 11 | 0.088385 | 0.119591 |
| 124 | boundary {"name":"derivation forks"} | shuffle | 1 | >1 (requested 2) | >1 (requested 2) | 0.116993 | 0.165047 |
| 125 | boundary {"name":"derivation forks"} | shuffle | 10 | >10 (requested 11) | >10 (requested 11) | 0.138589 | 0.240992 |
| 126 | boundary {"name":"derivation forks"} | shuffle | 11 | 11 | 11 | 0.093538 | 0.190071 |
| 127 | boundary {"name":"derivation forks"} | shuffle | 12 | 11 | 11 | 0.086450 | 0.183270 |
| 128 | boundary {"name":"dangling"} | original | 10000000 | 8 | 39 | 0.106058 | 0.127538 |
| 129 | boundary {"name":"dangling"} | original | 1 | >1 (requested 2) | >1 (requested 2) | 0.102911 | 0.103112 |
| 130 | boundary {"name":"dangling"} | original | 7 | >7 (requested 8) | >7 (requested 8) | 0.115415 | 0.094303 |
| 131 | boundary {"name":"dangling"} | original | 8 | 8 | >8 (requested 9) | 0.093138 | 0.103517 |
| 132 | boundary {"name":"dangling"} | original | 9 | 8 | >9 (requested 10) | 0.100906 | 0.112446 |
| 133 | boundary {"name":"dangling"} | shuffle | 10000000 | 8 | 39 | 0.084077 | 0.094091 |
| 134 | boundary {"name":"dangling"} | shuffle | 1 | >1 (requested 2) | >1 (requested 2) | 0.163709 | 0.099350 |
| 135 | boundary {"name":"dangling"} | shuffle | 7 | >7 (requested 8) | >7 (requested 8) | 0.107194 | 0.099103 |
| 136 | boundary {"name":"dangling"} | shuffle | 8 | 8 | >8 (requested 9) | 0.075213 | 0.116848 |
| 137 | boundary {"name":"dangling"} | shuffle | 9 | 8 | >9 (requested 10) | 0.077622 | 0.104624 |
| 138 | boundary {"name":"one"} | original | 10000000 | 20 | 44 | 0.204152 | 0.109103 |
| 139 | boundary {"name":"one"} | original | 1 | >1 (requested 2) | >1 (requested 2) | 0.217231 | 0.106280 |
| 140 | boundary {"name":"one"} | original | 19 | >19 (requested 20) | >19 (requested 20) | 0.303878 | 0.125926 |
| 141 | boundary {"name":"one"} | original | 20 | 20 | >20 (requested 21) | 0.088457 | 0.116213 |
| 142 | boundary {"name":"one"} | original | 21 | 20 | >21 (requested 22) | 0.090034 | 0.119315 |
| 143 | boundary {"name":"one"} | shuffle | 10000000 | 20 | 44 | 0.090785 | 0.105392 |
| 144 | boundary {"name":"one"} | shuffle | 1 | >1 (requested 2) | >1 (requested 2) | 0.143617 | 0.112812 |
| 145 | boundary {"name":"one"} | shuffle | 19 | >19 (requested 20) | >19 (requested 20) | 0.129933 | 0.126471 |
| 146 | boundary {"name":"one"} | shuffle | 20 | 20 | >20 (requested 21) | 0.113708 | 0.156234 |
| 147 | boundary {"name":"one"} | shuffle | 21 | 20 | >21 (requested 22) | 0.088507 | 0.114526 |
| 148 | parity {"kind":"lineage","seed":1} | original | 10000000 | 184927 (sum; 0 crossings) | 240967 (sum; 0 crossings) | 146.220279 | 151.325302 |
| 149 | parity {"kind":"lineage","seed":1} | shuffle | 10000000 | 190798 (sum; 0 crossings) | 240967 (sum; 0 crossings) | 157.368369 | 149.307344 |
| 150 | parity {"kind":"derivation","seed":1} | original | 10000000 | 60870 (sum; 0 crossings) | 60870 (sum; 0 crossings) | 88.828392 | 80.300493 |
| 151 | parity {"kind":"derivation","seed":1} | shuffle | 10000000 | 60870 (sum; 0 crossings) | 60870 (sum; 0 crossings) | 79.197128 | 82.528014 |
