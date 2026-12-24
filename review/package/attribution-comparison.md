# F1 and canonical-order attribution, fresh runs

F1-only copies only candidate lineage.ts onto R4; canonical-only copies only candidate record-set.ts. These disposable hybrids are measurement builds, not commits claimed as the candidate. Every non-timing field of each of their 152 rows matches its packaged reference. Refused charges are included in requested steps; exhausted rows do not reveal decision cost. Parity step sums are over 600 separately budgeted calls.

| Row | Case | Order | Limit | R4 steps | F1-only steps | Order-only steps | R5 steps | F1 delta | Order after F1 delta | Order alone delta | R4 ms | F1 ms | Order ms | R5 ms |
|---:|---|---|---:|---|---|---|---|---|---|---|---:|---:|---:|---:|
| 0 | diamondChain {"count":1} | original | 10000000 | 188 | 278 | 188 | 278 | 90 | 0 | 0 | 1.286100 | 1.260873 | 1.237912 | 0.883030 |
| 1 | diamondChain {"count":1} | shuffle | 10000000 | 188 | 278 | 188 | 278 | 90 | 0 | 0 | 0.796513 | 0.718310 | 1.170619 | 0.734329 |
| 2 | diamondChain {"count":2} | original | 10000000 | 521 | 650 | 521 | 650 | 129 | 0 | 0 | 1.063870 | 1.026129 | 1.882738 | 1.282968 |
| 3 | diamondChain {"count":2} | shuffle | 10000000 | 521 | 650 | 521 | 650 | 129 | 0 | 0 | 1.072606 | 0.931552 | 1.658981 | 1.154868 |
| 4 | diamondChain {"count":3} | original | 10000000 | 1308 | 1476 | 1308 | 1476 | 168 | 0 | 0 | 1.153898 | 1.114005 | 2.023440 | 1.223961 |
| 5 | diamondChain {"count":3} | shuffle | 10000000 | 1308 | 1476 | 1308 | 1476 | 168 | 0 | 0 | 1.164509 | 1.024171 | 1.125297 | 1.132584 |
| 6 | diamondChain {"count":4} | original | 10000000 | 3447 | 3654 | 3447 | 3654 | 207 | 0 | 0 | 1.809815 | 1.637034 | 1.701426 | 1.793718 |
| 7 | diamondChain {"count":4} | shuffle | 10000000 | 3447 | 3654 | 3447 | 3654 | 207 | 0 | 0 | 2.118863 | 1.958910 | 2.650311 | 1.518345 |
| 8 | diamondChain {"count":5} | original | 10000000 | 10306 | 10552 | 10306 | 10552 | 246 | 0 | 0 | 3.151353 | 2.536694 | 2.703344 | 2.509653 |
| 9 | diamondChain {"count":5} | shuffle | 10000000 | 10306 | 10552 | 10306 | 10552 | 246 | 0 | 0 | 2.770884 | 2.655573 | 2.458601 | 2.395587 |
| 10 | diamondChain {"count":6} | original | 10000000 | 35533 | 35818 | 35533 | 35818 | 285 | 0 | 0 | 7.072312 | 5.962841 | 6.367880 | 5.345630 |
| 11 | diamondChain {"count":6} | shuffle | 10000000 | 35533 | 35818 | 35533 | 35818 | 285 | 0 | 0 | 5.077192 | 5.869999 | 7.518951 | 5.858115 |
| 12 | diamondChain {"count":7} | original | 10000000 | 136984 | 137308 | 136984 | 137308 | 324 | 0 | 0 | 15.738052 | 15.759816 | 16.452651 | 15.543697 |
| 13 | diamondChain {"count":7} | shuffle | 10000000 | 136984 | 137308 | 136984 | 137308 | 324 | 0 | 0 | 19.401446 | 15.441165 | 17.087855 | 15.267909 |
| 14 | diamondChain {"count":8} | original | 10000000 | 565283 | 565646 | 565283 | 565646 | 363 | 0 | 0 | 37.266392 | 37.694093 | 44.061457 | 40.704567 |
| 15 | diamondChain {"count":8} | shuffle | 10000000 | 565283 | 565646 | 565283 | 565646 | 363 | 0 | 0 | 40.243719 | 38.917461 | 41.427112 | 38.625937 |
| 16 | diamondChain {"count":9} | original | 10000000 | 2414190 | 2414592 | 2414190 | 2414592 | 402 | 0 | 0 | 127.154167 | 134.362181 | 130.587041 | 121.885186 |
| 17 | diamondChain {"count":9} | shuffle | 10000000 | 2414190 | 2414592 | 2414190 | 2414592 | 402 | 0 | 0 | 125.862986 | 128.925704 | 125.190811 | 126.518431 |
| 18 | diamondChain {"count":10} | original | 10000000 | >10000000 (request 10000002) | >10000000 (request 10000003) | >10000000 (request 10000002) | >10000000 (request 10000003) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 555.088523 | 563.331098 | 569.935631 | 563.272143 |
| 19 | diamondChain {"count":10} | shuffle | 10000000 | >10000000 (request 10000008) | >10000000 (request 10000009) | >10000000 (request 10000002) | >10000000 (request 10000003) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 549.718089 | 569.401917 | 582.721199 | 565.125017 |
| 20 | diamondChain {"count":11} | original | 10000000 | >10000000 (request 10000004) | >10000000 (request 10000007) | >10000000 (request 10000004) | >10000000 (request 10000007) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 531.044743 | 566.248476 | 544.497890 | 548.901927 |
| 21 | diamondChain {"count":11} | shuffle | 10000000 | >10000000 (request 10000004) | >10000000 (request 10000007) | >10000000 (request 10000004) | >10000000 (request 10000007) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 566.386550 | 553.275601 | 532.548573 | 570.294525 |
| 22 | diamondChain {"count":12} | original | 10000000 | >10000000 (request 10000004) | >10000000 (request 10000007) | >10000000 (request 10000004) | >10000000 (request 10000007) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 565.514605 | 562.298980 | 543.233457 | 578.649606 |
| 23 | diamondChain {"count":12} | shuffle | 10000000 | >10000000 (request 10000004) | >10000000 (request 10000007) | >10000000 (request 10000004) | >10000000 (request 10000007) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 585.191599 | 553.424126 | 522.275173 | 566.158053 |
| 24 | interlocked {"holes":1,"pigeons":2} | original | 10000000 | 8 | 39 | 8 | 39 | 31 | 0 | 0 | 0.082550 | 0.073485 | 0.167097 | 0.099738 |
| 25 | interlocked {"holes":1,"pigeons":2} | shuffle | 10000000 | 8 | 39 | 8 | 39 | 31 | 0 | 0 | 0.065279 | 0.059591 | 0.132201 | 0.070820 |
| 26 | interlocked {"holes":2,"pigeons":3} | original | 10000000 | 426 | 518 | 426 | 518 | 92 | 0 | 0 | 0.300368 | 0.276974 | 0.511827 | 0.348743 |
| 27 | interlocked {"holes":2,"pigeons":3} | shuffle | 10000000 | 422 | 518 | 426 | 518 | 96 | 0 | 4 | 0.285343 | 0.272774 | 0.289485 | 0.316001 |
| 28 | interlocked {"holes":2,"pigeons":2} | original | 10000000 | 154 | 203 | 154 | 203 | 49 | 0 | 0 | 0.168060 | 0.182375 | 0.203912 | 0.182814 |
| 29 | interlocked {"holes":2,"pigeons":2} | shuffle | 10000000 | 176 | 229 | 154 | 203 | 53 | -26 | -22 | 0.186823 | 0.176546 | 0.166308 | 0.175881 |
| 30 | interlocked {"holes":3,"pigeons":4} | original | 10000000 | 2096 | 2313 | 2096 | 2313 | 217 | 0 | 0 | 0.909371 | 0.909131 | 0.892841 | 0.927020 |
| 31 | interlocked {"holes":3,"pigeons":4} | shuffle | 10000000 | 2110 | 2331 | 2096 | 2313 | 221 | -18 | -14 | 0.891660 | 0.716050 | 0.902158 | 0.807679 |
| 32 | interlocked {"holes":3,"pigeons":3} | original | 10000000 | 994 | 1129 | 994 | 1129 | 135 | 0 | 0 | 0.513424 | 0.443346 | 0.449785 | 0.463720 |
| 33 | interlocked {"holes":3,"pigeons":3} | shuffle | 10000000 | 903 | 1046 | 994 | 1129 | 143 | 83 | 91 | 0.521817 | 0.464149 | 0.775841 | 0.488512 |
| 34 | interlocked {"holes":4,"pigeons":5} | original | 10000000 | 12202 | 12622 | 12202 | 12622 | 420 | 0 | 0 | 4.077202 | 2.150786 | 2.087906 | 2.078946 |
| 35 | interlocked {"holes":4,"pigeons":5} | shuffle | 10000000 | 12092 | 12524 | 12202 | 12622 | 432 | 98 | 110 | 3.813921 | 2.058848 | 2.052047 | 2.175382 |
| 36 | interlocked {"holes":4,"pigeons":4} | original | 10000000 | 3786 | 4073 | 3786 | 4073 | 287 | 0 | 0 | 1.333807 | 0.928778 | 0.891817 | 0.910195 |
| 37 | interlocked {"holes":4,"pigeons":4} | shuffle | 10000000 | 3277 | 3572 | 3786 | 4073 | 295 | 501 | 509 | 0.875469 | 0.924794 | 0.911611 | 0.912794 |
| 38 | interlocked {"holes":5,"pigeons":6} | original | 10000000 | 170105 | 170824 | 170105 | 170824 | 719 | 0 | 0 | 11.028661 | 9.949074 | 11.073021 | 9.825807 |
| 39 | interlocked {"holes":5,"pigeons":6} | shuffle | 10000000 | 169645 | 170384 | 170105 | 170824 | 739 | 440 | 460 | 10.836357 | 10.179690 | 10.148410 | 10.217547 |
| 40 | interlocked {"holes":5,"pigeons":5} | original | 10000000 | 10830 | 11353 | 10830 | 11353 | 523 | 0 | 0 | 1.899851 | 1.814632 | 1.726289 | 1.777401 |
| 41 | interlocked {"holes":5,"pigeons":5} | shuffle | 10000000 | 7944 | 8479 | 10830 | 11353 | 535 | 2874 | 2886 | 1.500218 | 1.815870 | 2.546066 | 1.622279 |
| 42 | interlocked {"holes":6,"pigeons":7} | original | 10000000 | 5807286 | 5808418 | 5807286 | 5808418 | 1132 | 0 | 0 | 197.120853 | 244.085783 | 181.628252 | 197.087840 |
| 43 | interlocked {"holes":6,"pigeons":7} | shuffle | 10000000 | 5806853 | 5808005 | 5807286 | 5808418 | 1152 | 413 | 433 | 197.674022 | 195.943306 | 180.049917 | 188.980942 |
| 44 | interlocked {"holes":6,"pigeons":6} | original | 10000000 | 25896 | 26757 | 25896 | 26757 | 861 | 0 | 0 | 2.984758 | 3.229604 | 2.872528 | 5.408381 |
| 45 | interlocked {"holes":6,"pigeons":6} | shuffle | 10000000 | 19006 | 19883 | 25896 | 26757 | 877 | 6874 | 6890 | 2.492255 | 2.646340 | 3.026158 | 4.975761 |
| 46 | interlocked {"holes":7,"pigeons":8} | original | 10000000 | >10000000 (request 10000005) | >10000000 (request 10000004) | >10000000 (request 10000005) | >10000000 (request 10000004) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 272.044595 | 275.877287 | 266.267438 | 273.353368 |
| 47 | interlocked {"holes":7,"pigeons":8} | shuffle | 10000000 | >10000000 (request 10000006) | >10000000 (request 10000005) | >10000000 (request 10000005) | >10000000 (request 10000004) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 282.541226 | 262.215325 | 310.581214 | 266.145512 |
| 48 | interlocked {"holes":7,"pigeons":7} | original | 10000000 | 54685 | 56004 | 54685 | 56004 | 1319 | 0 | 0 | 6.146091 | 5.375005 | 5.403246 | 5.375740 |
| 49 | interlocked {"holes":7,"pigeons":7} | shuffle | 10000000 | 35691 | 37034 | 54685 | 56004 | 1343 | 18970 | 18994 | 4.254235 | 4.149573 | 5.539101 | 10.982280 |
| 50 | interlocked {"holes":8,"pigeons":9} | original | 10000000 | >10000000 (request 10000007) | >10000000 (request 10000005) | >10000000 (request 10000007) | >10000000 (request 10000005) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 254.469775 | 267.821620 | 268.842253 | 251.318910 |
| 51 | interlocked {"holes":8,"pigeons":9} | shuffle | 10000000 | >10000000 (request 10000003) | >10000000 (request 10000007) | >10000000 (request 10000007) | >10000000 (request 10000005) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 257.688676 | 296.864204 | 265.704561 | 285.475291 |
| 52 | interlocked {"holes":8,"pigeons":8} | original | 10000000 | 105348 | 107263 | 105348 | 107263 | 1915 | 0 | 0 | 11.836067 | 10.391939 | 9.974569 | 11.205629 |
| 53 | interlocked {"holes":8,"pigeons":8} | shuffle | 10000000 | 67257 | 69192 | 105348 | 107263 | 1935 | 38071 | 38091 | 7.681799 | 6.744795 | 12.354309 | 10.833162 |
| 54 | unrelated {"count":32} | original | 10000000 | 640 | 1408 | 640 | 1408 | 768 | 0 | 0 | 1.812892 | 1.210999 | 1.617365 | 1.569332 |
| 55 | unrelated {"count":32} | original | 1600 | 640 | 1408 | 640 | 1408 | 768 | 0 | 0 | 1.262291 | 1.676073 | 1.593629 | 1.453795 |
| 56 | unrelated {"count":32} | shuffle | 10000000 | 640 | 1408 | 640 | 1408 | 768 | 0 | 0 | 1.246668 | 1.733927 | 1.679264 | 1.302281 |
| 57 | unrelated {"count":32} | shuffle | 1600 | 640 | 1408 | 640 | 1408 | 768 | 0 | 0 | 1.174679 | 1.120011 | 1.858653 | 1.370532 |
| 58 | unrelated {"count":256} | original | 10000000 | 5120 | 11264 | 5120 | 11264 | 6144 | 0 | 0 | 10.997986 | 11.630959 | 10.128670 | 11.404519 |
| 59 | unrelated {"count":256} | original | 12800 | 5120 | 11264 | 5120 | 11264 | 6144 | 0 | 0 | 11.558706 | 18.046770 | 10.080820 | 10.299493 |
| 60 | unrelated {"count":256} | shuffle | 10000000 | 5120 | 11264 | 5120 | 11264 | 6144 | 0 | 0 | 10.151704 | 12.740674 | 10.676941 | 10.738609 |
| 61 | unrelated {"count":256} | shuffle | 12800 | 5120 | 11264 | 5120 | 11264 | 6144 | 0 | 0 | 10.165743 | 12.207529 | 9.551835 | 10.049674 |
| 62 | boundary {"name":"accepted"} | original | 10000000 | 80 | 176 | 80 | 176 | 96 | 0 | 0 | 0.156848 | 0.201508 | 0.164578 | 0.174223 |
| 63 | boundary {"name":"accepted"} | original | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.157423 | 0.163469 | 0.168262 | 0.151979 |
| 64 | boundary {"name":"accepted"} | original | 79 | >79 (request 80) | >79 (request 80) | >79 (request 80) | >79 (request 80) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.252675 | 0.180309 | 0.249397 | 0.172617 |
| 65 | boundary {"name":"accepted"} | original | 80 | 80 | >80 (request 82) | 80 | >80 (request 82) | unknown (exhausted) | unknown (exhausted) | 0 | 0.220032 | 0.174255 | 0.212260 | 0.169997 |
| 66 | boundary {"name":"accepted"} | original | 81 | 80 | >81 (request 82) | 80 | >81 (request 82) | unknown (exhausted) | unknown (exhausted) | 0 | 0.178374 | 0.166977 | 0.187367 | 0.185944 |
| 67 | boundary {"name":"accepted"} | shuffle | 10000000 | 80 | 176 | 80 | 176 | 96 | 0 | 0 | 0.205981 | 0.177140 | 0.192014 | 0.172418 |
| 68 | boundary {"name":"accepted"} | shuffle | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.177343 | 0.148206 | 0.277938 | 0.162207 |
| 69 | boundary {"name":"accepted"} | shuffle | 79 | >79 (request 80) | >79 (request 80) | >79 (request 80) | >79 (request 80) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.218517 | 0.159310 | 0.209489 | 0.161887 |
| 70 | boundary {"name":"accepted"} | shuffle | 80 | 80 | >80 (request 82) | 80 | >80 (request 82) | unknown (exhausted) | unknown (exhausted) | 0 | 0.166357 | 0.175775 | 0.179751 | 0.163837 |
| 71 | boundary {"name":"accepted"} | shuffle | 81 | 80 | >81 (request 82) | 80 | >81 (request 82) | unknown (exhausted) | unknown (exhausted) | 0 | 0.183697 | 0.155544 | 0.232408 | 0.162351 |
| 72 | boundary {"name":"search"} | original | 10000000 | 426 | 518 | 426 | 518 | 92 | 0 | 0 | 0.256008 | 0.324063 | 0.384795 | 0.306793 |
| 73 | boundary {"name":"search"} | original | 1 | >1 (request 2) | >1 (request 3) | >1 (request 2) | >1 (request 3) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.132993 | 0.168835 | 0.133832 | 0.134261 |
| 74 | boundary {"name":"search"} | original | 421 | >421 (request 424) | >421 (request 423) | >421 (request 424) | >421 (request 423) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.312962 | 0.267965 | 0.537967 | 0.252748 |
| 75 | boundary {"name":"search"} | original | 422 | >422 (request 424) | >422 (request 423) | >422 (request 424) | >422 (request 423) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.300382 | 0.260182 | 0.304360 | 0.253319 |
| 76 | boundary {"name":"search"} | original | 423 | >423 (request 424) | >423 (request 425) | >423 (request 424) | >423 (request 425) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.284031 | 0.248680 | 0.271056 | 0.252403 |
| 77 | boundary {"name":"search"} | original | 425 | >425 (request 426) | >425 (request 428) | >425 (request 426) | >425 (request 428) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.302704 | 0.289190 | 0.305526 | 0.247374 |
| 78 | boundary {"name":"search"} | original | 426 | 426 | >426 (request 428) | 426 | >426 (request 428) | unknown (exhausted) | unknown (exhausted) | 0 | 0.239714 | 0.264671 | 0.255875 | 0.232654 |
| 79 | boundary {"name":"search"} | original | 427 | 426 | >427 (request 428) | 426 | >427 (request 428) | unknown (exhausted) | unknown (exhausted) | 0 | 0.251064 | 0.239475 | 0.239248 | 0.232780 |
| 80 | boundary {"name":"search"} | shuffle | 10000000 | 422 | 518 | 426 | 518 | 96 | 0 | 4 | 0.232901 | 0.267309 | 0.264065 | 0.243653 |
| 81 | boundary {"name":"search"} | shuffle | 1 | >1 (request 2) | >1 (request 3) | >1 (request 2) | >1 (request 3) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.125886 | 0.127464 | 0.130461 | 0.143069 |
| 82 | boundary {"name":"search"} | shuffle | 421 | >421 (request 422) | >421 (request 423) | >421 (request 424) | >421 (request 423) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.401394 | 0.231885 | 0.311615 | 0.233483 |
| 83 | boundary {"name":"search"} | shuffle | 422 | 422 | >422 (request 423) | >422 (request 424) | >422 (request 423) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.227480 | 0.233209 | 0.280112 | 0.225050 |
| 84 | boundary {"name":"search"} | shuffle | 423 | 422 | >423 (request 425) | >423 (request 424) | >423 (request 425) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.237570 | 0.272805 | 0.319097 | 0.264582 |
| 85 | boundary {"name":"search"} | shuffle | 425 | 422 | >425 (request 428) | >425 (request 426) | >425 (request 428) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.369771 | 0.272056 | 0.290555 | 0.246171 |
| 86 | boundary {"name":"search"} | shuffle | 426 | 422 | >426 (request 428) | 426 | >426 (request 428) | unknown (exhausted) | unknown (exhausted) | 4 | 0.367098 | 0.249713 | 0.270285 | 0.236286 |
| 87 | boundary {"name":"search"} | shuffle | 427 | 422 | >427 (request 428) | 426 | >427 (request 428) | unknown (exhausted) | unknown (exhausted) | 4 | 0.406860 | 0.231419 | 0.247317 | 0.228359 |
| 88 | boundary {"name":"explanation"} | original | 10000000 | 521 | 650 | 521 | 650 | 129 | 0 | 0 | 0.511011 | 0.409648 | 0.334548 | 0.324455 |
| 89 | boundary {"name":"explanation"} | original | 1 | >1 (request 2) | >1 (request 3) | >1 (request 2) | >1 (request 3) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.157255 | 0.162197 | 0.158890 | 0.164376 |
| 90 | boundary {"name":"explanation"} | original | 520 | >520 (request 521) | >520 (request 522) | >520 (request 521) | >520 (request 522) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.407655 | 0.387684 | 0.344482 | 0.353981 |
| 91 | boundary {"name":"explanation"} | original | 521 | 521 | >521 (request 522) | 521 | >521 (request 522) | unknown (exhausted) | unknown (exhausted) | 0 | 0.330001 | 0.532779 | 0.311109 | 0.327732 |
| 92 | boundary {"name":"explanation"} | original | 522 | 521 | >522 (request 525) | 521 | >522 (request 525) | unknown (exhausted) | unknown (exhausted) | 0 | 0.349958 | 0.360219 | 0.335230 | 0.381617 |
| 93 | boundary {"name":"explanation"} | shuffle | 10000000 | 521 | 650 | 521 | 650 | 129 | 0 | 0 | 0.466535 | 0.386924 | 0.342460 | 0.323345 |
| 94 | boundary {"name":"explanation"} | shuffle | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 3) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.168886 | 0.153283 | 0.176226 | 0.166275 |
| 95 | boundary {"name":"explanation"} | shuffle | 520 | >520 (request 521) | >520 (request 521) | >520 (request 521) | >520 (request 522) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.383488 | 0.341660 | 0.345244 | 0.325162 |
| 96 | boundary {"name":"explanation"} | shuffle | 521 | 521 | >521 (request 523) | 521 | >521 (request 522) | unknown (exhausted) | unknown (exhausted) | 0 | 0.341474 | 0.440395 | 0.333742 | 0.327298 |
| 97 | boundary {"name":"explanation"} | shuffle | 522 | 521 | >522 (request 523) | 521 | >522 (request 525) | unknown (exhausted) | unknown (exhausted) | 0 | 0.311002 | 0.442489 | 0.332496 | 0.308194 |
| 98 | boundary {"name":"singles"} | original | 10000000 | 8 | 39 | 8 | 39 | 31 | 0 | 0 | 0.048042 | 0.067907 | 0.053998 | 0.052247 |
| 99 | boundary {"name":"singles"} | original | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.061446 | 0.070534 | 0.062246 | 0.061971 |
| 100 | boundary {"name":"singles"} | original | 7 | >7 (request 8) | >7 (request 8) | >7 (request 8) | >7 (request 8) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.081350 | 0.069716 | 0.069820 | 0.070040 |
| 101 | boundary {"name":"singles"} | original | 8 | 8 | >8 (request 9) | 8 | >8 (request 9) | unknown (exhausted) | unknown (exhausted) | 0 | 0.047662 | 0.123135 | 0.050343 | 0.077082 |
| 102 | boundary {"name":"singles"} | original | 9 | 8 | >9 (request 10) | 8 | >9 (request 10) | unknown (exhausted) | unknown (exhausted) | 0 | 0.052976 | 0.108149 | 0.058323 | 0.070593 |
| 103 | boundary {"name":"singles"} | shuffle | 10000000 | 8 | 39 | 8 | 39 | 31 | 0 | 0 | 0.045847 | 0.062754 | 0.050225 | 0.063071 |
| 104 | boundary {"name":"singles"} | shuffle | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.060067 | 0.073633 | 0.062931 | 0.061809 |
| 105 | boundary {"name":"singles"} | shuffle | 7 | >7 (request 8) | >7 (request 8) | >7 (request 8) | >7 (request 8) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.073126 | 0.059733 | 0.071169 | 0.060253 |
| 106 | boundary {"name":"singles"} | shuffle | 8 | 8 | >8 (request 9) | 8 | >8 (request 9) | unknown (exhausted) | unknown (exhausted) | 0 | 0.044555 | 0.066169 | 0.047376 | 0.068767 |
| 107 | boundary {"name":"singles"} | shuffle | 9 | 8 | >9 (request 10) | 8 | >9 (request 10) | unknown (exhausted) | unknown (exhausted) | 0 | 0.046458 | 0.095351 | 0.049956 | 0.068839 |
| 108 | boundary {"name":"derivation"} | original | 10000000 | 4 | 4 | 4 | 4 | 0 | 0 | 0 | 0.135526 | 0.174037 | 0.163600 | 0.193370 |
| 109 | boundary {"name":"derivation"} | original | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.094460 | 0.100161 | 0.089587 | 0.098665 |
| 110 | boundary {"name":"derivation"} | original | 3 | >3 (request 4) | >3 (request 4) | >3 (request 4) | >3 (request 4) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.150387 | 0.093260 | 0.115118 | 0.097904 |
| 111 | boundary {"name":"derivation"} | original | 4 | 4 | 4 | 4 | 4 | 0 | 0 | 0 | 0.111950 | 0.060401 | 0.066010 | 0.103363 |
| 112 | boundary {"name":"derivation"} | original | 5 | 4 | 4 | 4 | 4 | 0 | 0 | 0 | 0.060289 | 0.058767 | 0.068490 | 0.067984 |
| 113 | boundary {"name":"derivation"} | shuffle | 10000000 | 4 | 4 | 4 | 4 | 0 | 0 | 0 | 0.087583 | 0.116603 | 0.064913 | 0.070731 |
| 114 | boundary {"name":"derivation"} | shuffle | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.103158 | 0.099092 | 0.088721 | 0.100542 |
| 115 | boundary {"name":"derivation"} | shuffle | 3 | >3 (request 4) | >3 (request 4) | >3 (request 4) | >3 (request 4) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.102429 | 0.087062 | 0.094491 | 0.104645 |
| 116 | boundary {"name":"derivation"} | shuffle | 4 | 4 | 4 | 4 | 4 | 0 | 0 | 0 | 0.060828 | 0.062106 | 0.083371 | 0.086433 |
| 117 | boundary {"name":"derivation"} | shuffle | 5 | 4 | 4 | 4 | 4 | 0 | 0 | 0 | 0.058736 | 0.059994 | 0.062925 | 0.077893 |
| 118 | boundary {"name":"derivation forks"} | original | 10000000 | 11 | 11 | 11 | 11 | 0 | 0 | 0 | 0.087838 | 0.094607 | 0.094517 | 0.105945 |
| 119 | boundary {"name":"derivation forks"} | original | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.120003 | 0.223337 | 0.113082 | 0.125926 |
| 120 | boundary {"name":"derivation forks"} | original | 10 | >10 (request 11) | >10 (request 11) | >10 (request 11) | >10 (request 11) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.130442 | 0.122367 | 0.119600 | 0.144231 |
| 121 | boundary {"name":"derivation forks"} | original | 11 | 11 | 11 | 11 | 11 | 0 | 0 | 0 | 0.084508 | 0.086196 | 0.091618 | 0.143422 |
| 122 | boundary {"name":"derivation forks"} | original | 12 | 11 | 11 | 11 | 11 | 0 | 0 | 0 | 0.083286 | 0.084323 | 0.090673 | 0.178606 |
| 123 | boundary {"name":"derivation forks"} | shuffle | 10000000 | 11 | 11 | 11 | 11 | 0 | 0 | 0 | 0.088385 | 0.167373 | 0.111035 | 0.119591 |
| 124 | boundary {"name":"derivation forks"} | shuffle | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.116993 | 0.114968 | 0.219577 | 0.165047 |
| 125 | boundary {"name":"derivation forks"} | shuffle | 10 | >10 (request 11) | >10 (request 11) | >10 (request 11) | >10 (request 11) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.138589 | 0.117038 | 0.222210 | 0.240992 |
| 126 | boundary {"name":"derivation forks"} | shuffle | 11 | 11 | 11 | 11 | 11 | 0 | 0 | 0 | 0.093538 | 0.090273 | 0.097863 | 0.190071 |
| 127 | boundary {"name":"derivation forks"} | shuffle | 12 | 11 | 11 | 11 | 11 | 0 | 0 | 0 | 0.086450 | 0.087396 | 0.087615 | 0.183270 |
| 128 | boundary {"name":"dangling"} | original | 10000000 | 8 | 39 | 8 | 39 | 31 | 0 | 0 | 0.106058 | 0.109419 | 0.129859 | 0.127538 |
| 129 | boundary {"name":"dangling"} | original | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.102911 | 0.100942 | 0.093116 | 0.103112 |
| 130 | boundary {"name":"dangling"} | original | 7 | >7 (request 8) | >7 (request 8) | >7 (request 8) | >7 (request 8) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.115415 | 0.130217 | 0.101405 | 0.094303 |
| 131 | boundary {"name":"dangling"} | original | 8 | 8 | >8 (request 9) | 8 | >8 (request 9) | unknown (exhausted) | unknown (exhausted) | 0 | 0.093138 | 0.102948 | 0.079335 | 0.103517 |
| 132 | boundary {"name":"dangling"} | original | 9 | 8 | >9 (request 10) | 8 | >9 (request 10) | unknown (exhausted) | unknown (exhausted) | 0 | 0.100906 | 0.102376 | 0.077267 | 0.112446 |
| 133 | boundary {"name":"dangling"} | shuffle | 10000000 | 8 | 39 | 8 | 39 | 31 | 0 | 0 | 0.084077 | 0.082761 | 0.082197 | 0.094091 |
| 134 | boundary {"name":"dangling"} | shuffle | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.163709 | 0.096416 | 0.101825 | 0.099350 |
| 135 | boundary {"name":"dangling"} | shuffle | 7 | >7 (request 8) | >7 (request 8) | >7 (request 8) | >7 (request 8) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.107194 | 0.092625 | 0.103402 | 0.099103 |
| 136 | boundary {"name":"dangling"} | shuffle | 8 | 8 | >8 (request 9) | 8 | >8 (request 9) | unknown (exhausted) | unknown (exhausted) | 0 | 0.075213 | 0.130023 | 0.087919 | 0.116848 |
| 137 | boundary {"name":"dangling"} | shuffle | 9 | 8 | >9 (request 10) | 8 | >9 (request 10) | unknown (exhausted) | unknown (exhausted) | 0 | 0.077622 | 0.099445 | 0.079860 | 0.104624 |
| 138 | boundary {"name":"one"} | original | 10000000 | 20 | 44 | 20 | 44 | 24 | 0 | 0 | 0.204152 | 0.115531 | 0.130912 | 0.109103 |
| 139 | boundary {"name":"one"} | original | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.217231 | 0.106416 | 0.104686 | 0.106280 |
| 140 | boundary {"name":"one"} | original | 19 | >19 (request 20) | >19 (request 20) | >19 (request 20) | >19 (request 20) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.303878 | 0.207141 | 0.200835 | 0.125926 |
| 141 | boundary {"name":"one"} | original | 20 | 20 | >20 (request 21) | 20 | >20 (request 21) | unknown (exhausted) | unknown (exhausted) | 0 | 0.088457 | 0.109560 | 0.095877 | 0.116213 |
| 142 | boundary {"name":"one"} | original | 21 | 20 | >21 (request 22) | 20 | >21 (request 22) | unknown (exhausted) | unknown (exhausted) | 0 | 0.090034 | 0.231707 | 0.191249 | 0.119315 |
| 143 | boundary {"name":"one"} | shuffle | 10000000 | 20 | 44 | 20 | 44 | 24 | 0 | 0 | 0.090785 | 0.275335 | 0.194839 | 0.105392 |
| 144 | boundary {"name":"one"} | shuffle | 1 | >1 (request 2) | >1 (request 2) | >1 (request 2) | >1 (request 2) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.143617 | 0.194363 | 0.104609 | 0.112812 |
| 145 | boundary {"name":"one"} | shuffle | 19 | >19 (request 20) | >19 (request 20) | >19 (request 20) | >19 (request 20) | unknown (exhausted) | unknown (exhausted) | unknown (exhausted) | 0.129933 | 0.133896 | 0.131488 | 0.126471 |
| 146 | boundary {"name":"one"} | shuffle | 20 | 20 | >20 (request 21) | 20 | >20 (request 21) | unknown (exhausted) | unknown (exhausted) | 0 | 0.113708 | 0.130851 | 0.111790 | 0.156234 |
| 147 | boundary {"name":"one"} | shuffle | 21 | 20 | >21 (request 22) | 20 | >21 (request 22) | unknown (exhausted) | unknown (exhausted) | 0 | 0.088507 | 0.127318 | 0.117144 | 0.114526 |
| 148 | parity {"kind":"lineage","seed":1} | original | 10000000 | 184927 sum | 240967 sum | 184927 sum | 240967 sum | 56040 | 0 | 0 | 146.220279 | 152.565488 | 161.736301 | 151.325302 |
| 149 | parity {"kind":"lineage","seed":1} | shuffle | 10000000 | 190798 sum | 246818 sum | 184927 sum | 240967 sum | 56020 | -5851 | -5871 | 157.368369 | 136.649611 | 151.590154 | 149.307344 |
| 150 | parity {"kind":"derivation","seed":1} | original | 10000000 | 60870 sum | 60870 sum | 60870 sum | 60870 sum | 0 | 0 | 0 | 88.828392 | 77.254981 | 87.068416 | 80.300493 |
| 151 | parity {"kind":"derivation","seed":1} | shuffle | 10000000 | 60870 sum | 60870 sum | 60870 sum | 60870 sum | 0 | 0 | 0 | 79.197128 | 84.825207 | 88.842365 | 82.528014 |
