(() => {
  'use strict';

  globalThis.drawLandscape = function drawLandscape(ctx) {
    const width = 1200;
    const height = 750;
    let seed = 33927;

    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function shape(color, path) {
      ctx.fillStyle = color;
      ctx.fill(new Path2D(path));
    }

    function line(color, thickness, path) {
      ctx.strokeStyle = color;
      ctx.lineWidth = thickness;
      ctx.stroke(new Path2D(path));
    }

    function rectangle(color, x, y, w, h) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }

    function gradient(top, bottom, stops) {
      const wash = ctx.createLinearGradient(0, top, 0, bottom);
      for (const [position, color] of stops) wash.addColorStop(position, color);
      return wash;
    }

    ctx.save();
    rectangle(gradient(0, 550, [[0, '#efa06c'], [0.48, '#f6b682'], [1, '#fae0ab']]), 0, 0, width, height);

    // The separate ink passes show through the edges of these high clouds.
    const clouds = [
      ['#ffcf9b', 'M0 92 C108 84 147 92 203 82 C273 67 310 63 400 67 C359 71 329 76 292 84 C253 96 206 107 126 105 L0 112Z'],
      ['#f8be8d', 'M0 172 C78 167 91 163 123 153 C157 142 203 143 223 146 C199 150 183 163 134 173 C84 183 38 184 0 187Z'],
      ['#ffd3a3', 'M824 109 C879 102 912 93 943 83 C976 73 1008 75 1070 76 C1042 82 1007 86 987 95 C950 109 932 117 887 121 L818 124Z'],
      ['#ffca93', 'M922 229 C968 219 1017 223 1064 212 C1115 199 1142 194 1200 200 L1200 213 C1151 210 1145 216 1115 225 C1055 246 988 239 922 244Z'],
      ['#ffe0a7', 'M0 301 C80 300 96 281 171 280 C229 279 261 288 315 285 C268 300 220 294 177 297 C109 300 76 315 0 313Z'],
      ['#ffe2af', 'M941 316 C996 317 1024 303 1075 304 C1122 304 1137 313 1200 301 L1200 321 C1149 329 1108 318 1064 321 C1019 324 994 327 941 325Z'],
    ];
    for (const [ink, path] of clouds) shape(ink, path);

    const sun = new Path2D();
    sun.arc(754, 206, 144, 0, 2 * Math.PI);
    ctx.fillStyle = gradient(61, 350, [[0, '#d64c40'], [0.53, '#e9573e'], [1, '#f48754']]);
    ctx.fill(sun);
    ctx.save();
    ctx.clip(sun);
    for (let i = 0; i < 3600; i += 1) {
      const x = 604 + random() * 300;
      const y = 60 + random() * 292;
      rectangle(i % 4 ? '#ffb66a26' : '#9d294127', x, y, 0.5 + random() * 2.2, 0.7 + random() * 1.1);
    }
    for (let i = 0; i < 28; i += 1) {
      const x = 600 + random() * 203;
      const y = 280 + random() * 67;
      rectangle('#ffc27a37', x, y, 28 + random() * 160, 0.7 + random() * 1.5);
    }
    ctx.restore();

    shape('#efaa82', 'M835 197 C877 193 905 186 937 184 C914 192 890 202 835 204 L800 204Z');
    shape('#fbc694', 'M781 205 C871 200 909 189 970 192 C931 196 912 213 846 214 L786 214Z');

    // Fuji is printed in indigo, then pale ivory and light blue over the summit.
    const mountain = 'M102 488 C246 456 315 423 388 355 C458 290 511 226 559 148 L575 153 L591 146 L604 151 L620 144 L644 148 L667 137 L689 146 C725 207 779 280 829 329 C892 390 969 433 1120 486 Z';
    shape(gradient(139, 478, [[0, '#557498'], [0.39, '#426685'], [0.78, '#304e73'], [1, '#52728b']]), mountain);

    const facets = [
      ['#60819e', 'M559 148 C543 208 510 254 494 309 C458 365 408 417 346 454 C422 421 490 369 535 312 C547 248 571 198 580 153Z'],
      ['#6c86a1', 'M577 155 C555 214 549 259 533 300 C512 344 474 406 426 444 C506 390 565 321 583 249 C587 216 598 176 604 151Z'],
      ['#35516e', 'M616 150 C603 225 602 278 610 335 C613 388 636 437 665 468 L727 473 C682 430 650 384 644 323 C638 250 626 209 625 145Z'],
      ['#3b5a7a', 'M646 148 C667 209 683 257 707 303 C738 364 804 419 887 457 L937 473 C855 404 810 367 779 327 C746 282 706 225 678 144Z'],
      ['#6e87a0', 'M640 148 C667 228 686 287 728 333 C756 369 782 388 820 407 C781 373 741 333 712 279 C693 234 674 185 664 141Z'],
      ['#253f63', 'M688 145 C727 243 767 287 799 319 C844 362 890 401 951 429 L986 443 C930 428 888 407 844 381 C791 345 730 271 688 145Z'],
      ['#7892a5', 'M523 203 C466 283 418 327 371 368 C324 405 274 438 221 455 C274 445 337 412 380 381 C436 341 488 273 523 203Z'],
    ];
    for (const [ink, path] of facets) shape(ink, path);

    const snow = 'M470 264 C504 224 532 192 559 148 L575 153 L591 146 L604 151 L620 144 L644 148 L667 137 L689 146 C713 187 728 209 758 247 L733 237 L717 225 L719 247 L739 273 L709 258 L692 238 L684 237 L681 220 L664 201 L670 226 L682 261 L661 249 L644 220 L635 214 L624 202 L618 220 L626 265 L614 252 L605 228 L601 238 L592 253 L592 231 L585 215 L574 219 L563 241 L552 246 L543 263 L531 271 L542 244 L549 214 L536 223 L526 242 L513 249 L495 273 L497 259 L483 267 L466 281Z';
    shape(gradient(135, 282, [[0, '#fff1d0'], [0.42, '#f5e9d1'], [1, '#c4d5d6']]), snow);
    shape('#b0c5cc', 'M615 152 L630 165 L642 172 L653 169 L666 180 L678 184 L711 214 L719 247 L739 273 L709 258 L692 238 L684 237 L681 220 L664 201 L670 226 L682 261 L661 249 L644 220 L635 214 L624 202 L618 220 L626 265 L614 252 L605 228 L604 214 L610 193Z');
    shape('#d3d9d5', 'M559 148 L571 177 L562 189 L561 207 L552 218 L543 263 L531 271 L542 244 L549 214 L536 223 L526 242 L513 249 L495 273 L497 259 L483 267 L466 281 L494 237 L528 207Z');
    shape('#fff6da', 'M552 169 L559 148 L575 153 L591 146 L604 151 L620 144 L644 148 L667 137 L689 146 L700 166 L679 158 L666 158 L653 163 L634 159 L622 156 L607 171 L594 167 L583 181 L573 176 L564 188Z');

    ctx.save();
    ctx.clip(new Path2D(mountain));
    for (let i = 0; i < 125; i += 1) {
      const x = 225 + random() * 750;
      const y = 244 + random() * 252;
      const direction = Math.sign(x - 617);
      const size = 7 + random() * 35;
      line(i % 4 ? '#acc1c230' : '#162e5059', 0.6 + random(), `M${x} ${y} q${direction * size * .17} ${size * .51} ${direction * size * .58} ${size}`);
    }
    ctx.restore();

    const hills = [
      ['#788e96', 'M0 350 C77 361 110 384 169 381 C244 376 278 399 332 415 C413 438 482 431 549 443 C616 455 707 435 765 426 C827 416 857 386 914 383 C985 383 1003 359 1061 353 C1117 343 1166 363 1200 341 L1200 514 L0 514Z'],
      ['#567986', 'M0 383 C63 378 87 390 127 410 C179 433 210 418 258 429 C310 440 378 455 443 457 C532 461 593 474 660 464 C733 456 786 455 831 438 C874 420 893 408 952 412 C1016 416 1060 387 1103 384 C1137 381 1161 382 1200 367 L1200 513 L0 513Z'],
      ['#3d687a', 'M0 402 C60 392 99 424 150 432 C194 438 230 436 282 453 C348 476 428 470 488 479 C546 481 598 481 655 475 C722 469 755 480 804 460 C881 430 904 448 965 436 C1047 421 1060 405 1114 408 C1151 411 1173 400 1200 392 L1200 515 L0 515Z'],
      ['#315967', 'M0 432 C67 432 114 470 176 466 C242 463 269 479 326 483 C417 489 542 490 634 494 C720 494 793 483 853 477 C922 469 942 476 1006 455 C1073 436 1123 443 1200 429 L1200 520 L0 520Z'],
      ['#294c5b', 'M0 459 C85 463 102 485 174 488 C263 491 288 497 355 499 C473 505 559 498 644 502 C718 506 780 492 846 493 C914 496 944 481 1004 476 C1053 472 1113 455 1200 454 L1200 521 L0 521Z'],
    ];
    for (const [ink, path] of hills) shape(ink, path);

    for (let i = 0; i < 290; i += 1) {
      const x = random() * width;
      const outer = Math.abs(x - width / 2) / (width / 2);
      const y = 500 - outer * (39 + random() * 12) + random() * 13;
      const h = 1 + random() * 5;
      const w = h * 0.34;
      shape(i % 3 ? '#244b597e' : '#77929677', `M${x - w} ${y} L${x} ${y - h} L${x + w} ${y}Z`);
    }

    // Open water and horizontal strokes of warm reflected sky.
    rectangle(gradient(506, 750, [[0, '#e1ad80'], [0.15, '#b59c86'], [0.48, '#658a91'], [0.78, '#3b707e'], [1, '#285967']]), 0, 509, width, 241);
    shape('#426b7e82', 'M0 514 L429 514 C406 522 462 531 505 542 C536 552 500 558 500 566 C534 577 505 590 473 603 C439 618 460 640 429 663 L0 677Z');
    shape('#4675849e', 'M1200 510 L811 511 C803 526 785 537 762 549 C749 559 779 566 769 574 C739 590 780 606 807 625 C831 646 832 665 856 684 L1200 687Z');
    const waterInks = ['#fae2ac90', '#ffca9590', '#2b5b7175', '#89a9a77c', '#d2c39a99', '#3264769d'];
    for (let i = 0; i < 780; i += 1) {
      const depth = random();
      const x = random() * width;
      const y = 510 + depth * 239;
      const length = 2 + random() ** 2 * (28 + depth * 135);
      const center = Math.abs(x - 687) < 152 - depth * 25;
      const ink = center && depth < 0.62 ? waterInks[i % 2] : waterInks[i % waterInks.length];
      shape(ink, `M${x} ${y} q${length * .53} ${-0.65 - depth} ${length} 0 q${-length * .37} ${0.75 + depth * 2.2} ${-length} ${0.8 + depth}Z`);
    }
    line('#fae2adcb', 1.1, 'M0 510 H326 M338 512 H708 M725 510 H1030 M1044 511 H1200');

    // A small lateen-rigged boat crosses the foreground.
    for (let i = 0; i < 25; i += 1) {
      const y = 617 + i * 1.37;
      const x = 759 + (random() - 0.5) * (18 + i * 1.8);
      rectangle(i % 4 ? '#cfa18483' : '#1b455383', x, y, 4 + random() * 19, 0.65 + random());
    }
    shape('#162e41', 'M718 607 Q758 612 809 602 L796 613 Q756 624 732 615Z');
    shape('#af614d', 'M720 609 Q758 615 804 605 L800 609 Q760 619 730 613Z');
    line('#253c47', 2, 'M768 608 L765 540 M767 548 L727 601 M765 545 L804 601');
    shape('#fae3a8', 'M764 544 Q746 579 727 600 Q745 598 764 604Z');
    shape('#edbf82', 'M730 598 Q748 586 764 545 L761 600Z');
    shape('#e8b387', 'M768 552 Q783 581 802 601 Q782 597 769 602Z');
    shape('#c87056', 'M765 540 Q774 537 782 539 L767 545Z');
    line('#fff1c5c4', 1, 'M725 620 Q758 625 792 618 M685 625 Q712 626 727 624 M799 617 L819 614');

    const island = '#183a43';
    shape(island, 'M0 680 Q46 673 88 683 Q120 680 184 694 Q220 712 271 717 L336 750 H0Z');
    shape('#224c4d', 'M0 698 Q50 688 106 704 Q140 700 196 716 L261 750 H0Z');
    shape(island, 'M1200 661 Q1145 656 1104 675 Q1075 692 1023 700 Q997 718 944 726 L924 750 H1200Z');
    shape('#285250', 'M1200 691 Q1154 681 1112 696 Q1090 713 1037 716 Q1030 735 999 750 H1200Z');

    function pine(x, base, size, direction) {
      ctx.save();
      ctx.translate(x, base);
      ctx.scale(size * direction, size);
      const trunk = '#153842';
      shape(trunk, 'M-13 4 Q-8 -52 0 -94 Q9 -135 24 -170 Q32 -190 33 -217 L38 -225 Q41 -199 32 -177 Q28 -152 16 -119 Q12 -94 6 -60 Q5 -31 9 3Z');
      const boughs = [[5, -53, 73, -83], [9, -75, -63, -101], [14, -104, 94, -132], [19, -126, -44, -148], [27, -150, 76, -179], [32, -175, -26, -191], [38, -203, 62, -222], [37, -215, 23, -234]];
      for (const [sx, sy, ex, ey] of boughs) {
        line(trunk, 3.9, `M${sx} ${sy} Q${(sx + ex) / 2} ${ey + 11} ${ex} ${ey}`);
        for (let j = 0; j < 24; j += 1) {
          const t = j / 24;
          const tx = ex + (sx - ex) * t * 0.92 + (random() - 0.5) * 20;
          const ty = ey + t * (sy - ey) * 0.55 + (random() - 0.5) * 13;
          const w = 5 + random() * 17;
          const h = 2 + random() * 4.5;
          const foliage = j % 8 === 0 ? '#37605a' : j % 3 === 0 ? '#245151' : trunk;
          shape(foliage, `M${tx - w} ${ty + h} q${w * .1} ${-h * 1.3} ${w * .56} ${-h * 1.4} q${w * .21} ${-h} ${w * .75} ${-h * .4} q${w * .69} ${-h * .3} ${w * .8} ${h * 1.2} q${-w * .38} ${h * .73} ${-w * 2.11} ${h * .6}Z`);
        }
      }
      ctx.restore();
    }

    pine(112, 694, .72, 1);
    pine(37, 714, 1.58, 1);
    pine(1133, 692, .77, -1);
    pine(1190, 698, 1.32, -1);
    pine(1071, 710, .37, -1);

    for (let i = 0; i < 65; i += 1) {
      const x = i % 2 ? random() * 238 : width - random() * 199;
      const y = 715 + random() * 42;
      const bend = (random() - .5) * 24;
      const blade = 4 + random() * 21;
      line(i % 3 ? '#44685b' : '#163c42', 0.8 + random(), `M${x} ${y} q${bend * .26} ${-blade * .69} ${bend} ${-blade}`);
    }

    // Distant birds and the paper grain complete the print.
    for (const [x, y, scale] of [[375, 186, 1], [396, 175, .72], [423, 191, .58], [443, 174, .52]]) {
      line('#775d5c', 1.3 * scale, `M${x - 7 * scale} ${y - 2 * scale} q${5 * scale} ${-3 * scale} ${7 * scale} ${3 * scale} q${4 * scale} ${-5 * scale} ${8 * scale} ${-3 * scale}`);
    }
    for (let i = 0; i < 28000; i += 1) {
      const x = random() * width;
      const y = random() * height;
      const size = 0.36 + random() * 1.48;
      rectangle(i % 4 === 0 ? '#faf0ca37' : i % 3 === 0 ? '#634f5530' : '#fff1c221', x, y, size, size * (.66 + random() * .82));
    }
    ctx.restore();
  };
})();
