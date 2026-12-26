"use strict";
const slots = 3;
function openBay(level) {
    let id = 0;
    return {
        floor: Array(level.art[0].length).fill(level.art.length - 1),
        lanes: level.lanes.map(row => row.map(item => ({
            id: ++id, color: item[0], need: Number(item.slice(1))
        }))),
        dock: [], collected: 0, moves: 0, result: 'playing'
    };
}
function sailOut(level, from, lane) {
    if (from.result !== 'playing' || !from.lanes[lane]?.length)
        return null;
    const slot = [0, 1, 2].find(i => !from.dock.some(boat => boat.slot === i));
    if (slot === undefined)
        return null;
    const entered = { ...from.lanes[lane][0], slot };
    const dock = [...from.dock, entered].map(boat => ({ ...boat }));
    const floor = [...from.floor];
    const pickups = [];
    // Oldest eligible boat first. Select the lowest exposed tile, leftmost
    // on a tie. A newly exposed color can immediately activate a waiting boat.
    while (dock.length) {
        let active = false;
        for (let i = 0; i < dock.length; i++) {
            const boat = dock[i];
            let col = -1, row = -1;
            for (let x = 0; x < floor.length; x++) {
                const y = floor[x];
                if (y > row && level.art[y][x] === boat.color) {
                    row = y;
                    col = x;
                }
            }
            if (col < 0)
                continue;
            floor[col]--;
            pickups.push({ x: col, y: row, slot: boat.slot, color: boat.color });
            if (--boat.need === 0)
                dock.splice(i, 1);
            active = true;
            break;
        }
        if (!active)
            break;
    }
    // A temporary third boat is safe if the full cascade frees any berth.
    const result = floor.every(y => y < 0) ? 'won' : dock.length === slots ? 'lost' : 'playing';
    const next = {
        lanes: from.lanes.map((line, i) => i === lane ? line.slice(1) : line),
        floor, dock, result, moves: from.moves + 1,
        collected: from.collected + pickups.length
    };
    return { next, entered, pickups };
}
const levels = [
    {
        name: '落日扬帆',
        art: [
            'AAAAAAAAAAAAAAAA',
            'AAYYAAAAARAAAAAA',
            'AYYYYAAARRAAAAAA',
            'AYYYYAAARRARAAAA',
            'AAYYAAARRRARRAAA',
            'AAAAAARRRRARRRAA',
            'AAAAARRRRRARRRRA',
            'AAAYYYYYYYYYYYYA',
            'BBBAARRRRRRRRAAB',
            'BBBBBAAAAAAABBBB',
            'AABBBBBBBBAAABBB',
        ],
        lanes: [
            ['B19', 'Y24'],
            ['A28', 'R35'],
            ['B5', 'A65'],
        ],
    },
    {
        name: '珊瑚游鱼',
        art: [
            'AAAAAAAAAAAAAAAAA',
            'AABAAAAAAAAAAABAA',
            'AAAAAAYYYYAAAAAAA',
            'ABAAYYYRRYYYYAAAR',
            'AAAYYBYYRRYYYRARR',
            'AAYYYYYYRRYYYYRRR',
            'AAAYYYYYRRYYYRARR',
            'AAAAYYYRRYYYAAAAR',
            'AAAAAARRRABAAAAAA',
            'BAAABAAAAAAAAAABA',
            'BBBBBAABBBBAABBBB',
        ],
        lanes: [
            ['A32', 'R14', 'A35'],
            ['Y17', 'B10'],
            ['R10', 'Y25'],
            ['B11', 'A33'],
        ],
    },
    {
        name: '青椰小岛',
        art: [
            'BBBBBBBBBBBBBBBBBBBBBBBB',
            'BBBBBBBBBBGGGGGBBBBBBBBB',
            'BBBGGGGGBGGGGGGGGBBBBBBB',
            'BBGGGGGGGGGGBBBGGBBBBBBA',
            'BGGGABGGGGGGGGGABBAAAAAA',
            'AGAAAGGGOGGGGGGGAAAAAAAA',
            'AAAAGGGOOOAGGAGGAAAYYYAA',
            'AAAAGAAOOAAAGGAGGAYYYYYA',
            'AAAAAAAOOAAAAGAAAAYYYYYA',
            'AAAAAAAAOOAAAAAAAAYYYYYA',
            'AAAAAAAAOOAAAAAAAAAYYYAA',
            'AAAAGGGAAOOAGGGGAAAAAAAA',
            'AAAYYYYYYYYYYYYYYYAAAAAA',
            'BYYYYYYYYYYYYYYYYYYYBBBB',
            'BBBBAAAABBBBBBAAAABBBBBA',
            'AABBBBBBBBBBBBBBBBBBAABB',
        ],
        lanes: [
            ['Y32', 'Y23', 'O14'],
            ['B39', 'A29', 'A27'],
            ['A36', 'B19', 'A41'],
            ['G26', 'G47', 'B51'],
        ],
    },
    {
        name: '浅滩红蟹',
        art: [
            'AAAABAAAAAAAAAAAAAAAAABAAAA',
            'AAAAAAAAAAAAAAAAAAAAAAAAAAA',
            'AARRAARAAAAAAAAAAAAARAARRAA',
            'ARRAARRAAAAAAAAAAAAARRAARRA',
            'ARRARRRAAABBAAABBAAARRRARRA',
            'AARRRRAAARBBRARBBRAAARRRRAA',
            'AAARRAAAARRRRARRRRAAAARRAAA',
            'AAARRRARRRRRRRRRRRRRARRRAAA',
            'ARRRRRRRRRRRRRRRRRRRRRRRRRA',
            'ARAAARRRYYRRRRRRRYYRRRAAARA',
            'AAARRRRRRRRBBRBBRRRRRRRRAAA',
            'AARRAAARRRRRRBRRRRRRAAARRAA',
            'AARAARRRRRRRRRRRRRRRRRAARAA',
            'AAAARRAAARRRRRRRRRAAARRAAAA',
            'AGAGRAAAAAGAAAAAGAAAAARGAGA',
            'GGAGGAAAGAGAAAAAGAGAAAGGAGG',
            'YGGGGBBBGGGYYYYYGGGBBBGGGGY',
            'YYYYYYYYYYYYBBBYYYYYYYYYYYY',
        ],
        lanes: [
            ['Y10', 'R34', 'A34'],
            ['Y25', 'A37', 'G32'],
            ['R24', 'A34', 'A38'],
            ['A45', 'R42', 'R39'],
            ['B24', 'R35', 'A33'],
        ],
    },
    {
        name: '极光灯塔',
        art: [
            'PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP',
            'PPPPYPPPPPPPPPPRRPPPPPPPPPPPPPPP',
            'PPPYYYPPPPPPPPRRRRPPPPPYPPPPPPPP',
            'PPPPYPPPPPPPPRRRRRRPPPYYYPPPPPPP',
            'PPPPPPPPPPPPRRRRRRRRPPPYPPPPPPPP',
            'PPPPPPPPPPPPPBYYYYBPPPPPPPPPPPPP',
            'PPPPPPPPPYYYYBYYYYBYYYYPPPPPPPPP',
            'PPPPPYYYYYYYYBYYYYBYYYYYYYYPPPPP',
            'PYYYYYYYYPPBBBBBBBBBBPPYYYYYYYYP',
            'YYYYYPPPPPPPRRRRRRRRPPPPPPPYYYYY',
            'YYPPPPPPPPPPRRRRRRRRPPPPPPPPPPYY',
            'PPPPPPPPPPPPAAABBAAAPPPPPPPPPPPP',
            'AAAAAPPPPPPPAAAAAAAAPPPPPPPPPAAA',
            'AAAAAAAAAAARRRRRRRRRRAAAAAAAAAAA',
            'AAAAGGGAAAARRRRRRRRRRAAAAGGGAAAA',
            'AAAGGGGGGGPAAAPPPPAAAPGGGGGGGAAA',
            'AGGGGGGGGGPAAAPPPPAAAPGGGGGGGGGA',
            'BBBBGGGGGGBBBBBBBBBBBBGGGGGGBBBB',
            'BAAABBBBBBBBBBAAAABBBBBBBBBBAAAB',
            'BBBBBBBBAABBBBBBBBBBBBAABBBBBBBB',
            'BBBBBBBBBBBBBAAAAAABBBBBBBBBBBBB',
        ],
        lanes: [
            ['B31', 'Y48', 'P60', 'R33'],
            ['A9', 'A23', 'A15', 'P50'],
            ['P39', 'B34', 'A25', 'P69'],
            ['R23', 'P58', 'B18', 'Y28'],
            ['G50', 'A28', 'B31'],
        ],
    },
];
const surface = document.getElementById('sea');
const port = document.getElementById('harbor');
const scenery = document.createElement('canvas');
let g = surface.getContext('2d');
const H = 1000;
let W = 1600, mid = W / 2, pixel = 1, narrow = false;
const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const mix = (from, to, t) => from + (to - from) * t;
const ease = (n) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const ink = '#103955', cream = '#fff9dc';
const font = '"Noto Sans SC","Microsoft YaHei","PingFang SC",system-ui,sans-serif';
function group(x, y, draw, sx = 1, sy = sx, rotate = 0) {
    g.save();
    g.translate(x, y);
    if (rotate)
        g.rotate(rotate);
    g.scale(sx, sy);
    draw();
    g.restore();
}
function grad(y1, y2, ...colors) {
    const fill = g.createLinearGradient(0, y1, 0, y2);
    colors.forEach((c, i) => fill.addColorStop(i / (colors.length - 1), c));
    return fill;
}
function radial(x, y, radius, ...colors) {
    const fill = g.createRadialGradient(x, y, 0, x, y, radius);
    colors.forEach((c, i) => fill.addColorStop(i / (colors.length - 1), c));
    return fill;
}
function paint(shape, fill, stroke, width = 1) {
    if (fill) {
        g.fillStyle = fill;
        g.fill(shape);
    }
    if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = width;
        g.stroke(shape);
    }
}
function path(d, fill, stroke, width = 1) {
    paint(new Path2D(d), fill, stroke, width);
}
function box(x, y, w, h, r, fill, stroke, width = 1) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    paint(p, fill, stroke, width);
}
function oval(x, y, w, h, fill, stroke, width = 1, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    paint(p, fill, stroke, width);
}
function line(x1, y1, x2, y2, stroke, width = 2) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.lineWidth = width;
    g.strokeStyle = stroke;
    g.stroke();
}
function label(str, x, y, size, color, weight = 800, edge, thickness = 0) {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = weight + ' ' + size + 'px ' + font;
    if (edge) {
        g.strokeStyle = edge;
        g.lineWidth = thickness;
        g.strokeText(str, x, y);
    }
    g.fillStyle = color;
    g.fillText(str, x, y);
}
function star(x, y, s, color = '#fffdda') {
    group(x, y, () => path('M0 -1 Q.12 -.15 .82 0 Q.12 .14 0 1 Q-.12 .14 -.82 0 Q-.12 -.15 0 -1', color), s);
}
function rng(seed) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
}
function prepare(ctx) {
    g = ctx;
    g.setTransform(pixel, 0, 0, pixel, 0, 0);
    g.lineCap = 'round';
    g.lineJoin = 'round';
}
const colors = {
    R: { name: '红', hi: '#ff9685', main: '#ff5047', shade: '#dc2036', deep: '#912039' },
    Y: { name: '黄', hi: '#fff493', main: '#ffda30', shade: '#f6a009', deep: '#af5712' },
    B: { name: '蓝', hi: '#70acff', main: '#2c7af0', shade: '#1950bb', deep: '#192e77' },
    G: { name: '绿', hi: '#b8fa75', main: '#59d451', shade: '#13a856', deep: '#126443' },
    P: { name: '紫', hi: '#e2adff', main: '#ae5af7', shade: '#823ada', deep: '#52277d' },
    A: { name: '青', hi: '#b4fff7', main: '#38e5e3', shade: '#00babc', deep: '#007282' },
    O: { name: '橙', hi: '#ffcf7c', main: '#ff912b', shade: '#e55a11', deep: '#a63e0f' }
};
function layoutFor(l) {
    const rows = l.art.length, cols = l.art[0].length;
    const queues = l.lanes.length;
    const depth = Math.max(...l.lanes.map(row => row.length));
    const small = W < 700;
    const headScale = Math.min(1, W / 1060);
    const toolGap = small ? Math.min(62, W / 8.3) : 76 * headScale;
    const top = small ? 164 : 127;
    const maxHeight = (small ? 336 : 354) - (depth - 2) * 29;
    const tileW = Math.min(maxHeight / rows * 1.10, (W - (small ? 51 : 75)) / cols);
    const tileH = Math.min(tileW * (small ? 1.16 : 1), maxHeight / rows);
    const boardW = tileW * cols, boardH = tileH * rows;
    const edge = top + boardH;
    const slotW = Math.min((W - 54) / 3, depth === 4 ? 166 : 183);
    const slotH = Math.min(slotW * .76, depth === 4 ? 98 : 111);
    const dockY = edge + (small ? 60 : 64) + slotH / 2;
    const guideY = dockY + slotH / 2 + (small ? 51 : 52);
    const queueStart = guideY + 35;
    const rowGap = (947 - queueStart) / depth;
    const laneWidth = Math.min((W - 36) / queues, queues === 3 ? 214 : queues === 4 ? 192 : 175);
    const boatSize = Math.min((laneWidth - 12) / 166, rowGap / 100, 1.14);
    const dockSize = Math.min((slotW - 13) / 166, slotH / 109);
    return {
        small, top, boardW, boardH, edge, tileW, tileH, slotW, slotH, dockY, guideY,
        laneWidth, boatSize, dockSize, depth, queues, rowGap, queueStart,
        laneX: (lane) => mid + (lane - (queues - 1) / 2) * laneWidth,
        laneY: (row) => queueStart + (row + .5) * rowGap,
        berthX: (slot) => mid + (slot - 1) * slotW,
        tileX: (x) => mid - boardW / 2 + (x + .5) * tileW,
        tileY: (y) => top + (y + .5) * tileH,
        toolY: small ? 36 : 54, toolGap, headScale,
        toolX: (i) => W - (small ? 12 : 32 * headScale) - (i + .5) * toolGap,
        hudLeft: small ? 14 : 34 * headScale, hudWidth: small ? Math.min(W * .52, 260) : 310 * headScale
    };
}
let geo;
function initializeView(l) {
    W = H * port.clientWidth / Math.max(1, port.clientHeight);
    mid = W / 2;
    pixel = Math.min(3, Math.max(.55, port.clientHeight * devicePixelRatio / H), 7300 / W);
    geo = layoutFor(l);
    narrow = W < 970;
    for (const c of [surface, scenery]) {
        c.width = Math.ceil(W * pixel);
        c.height = Math.ceil(H * pixel);
    }
    prepare(scenery.getContext('2d'));
    backdrop();
    quay();
    prepare(surface.getContext('2d'));
}
function buoyRing(x, y, s) {
    group(x, y, () => {
        oval(0, 3, 37, 37, null, '#834529', 5);
        oval(0, 0, 36, 36, null, '#fff1c1', 3.7);
        oval(0, 3, 26, 26, null, '#7e412d', 21);
        oval(0, 0, 26, 26, null, '#fff4d8', 20);
        g.save();
        g.strokeStyle = '#fa4f39';
        g.lineWidth = 20;
        g.lineCap = 'butt';
        for (let i = 0; i < 4; i++) {
            g.beginPath();
            g.arc(0, 0, 26, i * Math.PI / 2 - .37, i * Math.PI / 2 + .37);
            g.stroke();
        }
        g.restore();
        oval(0, 0, 33, 33, null, '#ffffef85', 3);
    }, s, s, .38);
}
// The panorama is painted only on resize. All shapes are local vector art.
function cloud(x, y, s) {
    group(x, y, () => {
        path('M-123 6 Q-122 -6 -87 -8 Q-80 -29 -51 -24 C-48 -70 18 -72 30 -38 Q64 -47 76 -18 Q101 -20 107 -6 Q134 -3 136 6Z', grad(-60, 8, '#fffced', '#fffef2', '#d7f4f5'));
        path('M-97 5 Q-65 -4 -46 0 Q-26 -19 1 -7 Q38 -19 56 -5 Q81 -7 103 5', '#c8ebf4');
        box(31, 12, 73, 4, 2, '#e6fcfa');
        box(-77, 15, 35, 3, 1.5, '#eefeff');
    }, s);
}
function pine(x, y, h) {
    group(x, y, () => {
        box(-2, -18, 4, 20, 2, '#896045');
        path('M0 -6 Q-14 -6 -12 -27 Q-9 -62 0 -76 Q11 -66 13 -25 Q14 -9 0 -6', '#167361');
        path('M-9 -22 Q-14 -37 0 -76 Q8 -59 4 -41 Q3 -21 -9 -22', '#44a768');
        path('M-8 -47 Q-2 -74 0 -76 L1 -57Z', '#a7cf61');
    }, h / 76);
}
function house(x, y, s, roof, wall) {
    group(x, y, () => {
        box(18, -43, 8, 21, 1, '#daa878');
        box(16, -46, 12, 5, 1, '#b95343');
        path('M-37 -1V-33L-18 -50L5 -31V-1Z', wall);
        box(3, -32, 34, 32, 1, '#e4b676');
        path('M-42 -31L-20 -52H18L42 -31L39 -28H2L-19 -44L-37 -27Z', '#974946');
        path('M-42 -33L-20 -52H18L42 -33H2L-19 -48L-38 -31Z', roof);
        line(-18, -51, 17, -51, '#ffc880', 2.5);
        box(-25, -21, 10, 20, 4, '#397685');
        box(-22, -36, 7, 8, 2, '#53929e');
        for (const a of [8, 23]) {
            box(a, -24, 8, 11, 1.2, '#32758c');
            line(a, -11, a + 8, -11, cream, 2);
        }
    }, s);
}
function rock(x, y, s) {
    group(x, y, () => {
        path('M-40 8L-31 -15L-8 -28L19 -24L35 -8L40 9L12 15L-12 14Z', '#506e78');
        path('M-36 5L-30 -15L-7 -27L13 -21L7 -3L-14 7Z', '#98a098');
        path('M-30 -15L-8 -28L19 -24L24 -17L-2 -13Z', '#e3c28e');
        path('M12 11L17 -8L23 -13L35 2L38 8Z', '#758389');
    }, s);
}
function islandBase(size) {
    oval(0, 8, size + 10, 13, '#98fcf1');
    oval(0, 4, size, 12, '#fff2c5');
    oval(-7, 0, size - 10, 12, '#e6a75b');
    oval(-14, -6, size - 19, 9, '#8dbf53');
    for (let i = -3; i <= 3; i++)
        rock((i / 3) * size * .86, 4 + 5 * Math.sin(i), .35 + .15 * (i % 2 === 0 ? 1 : 0));
}
function lighthouse(x, y, s) {
    group(x, y, () => {
        islandBase(140);
        pine(-82, -6, 65);
        pine(-104, -5, 45);
        pine(71, -6, 72);
        house(45, 0, .89, '#ee6550', '#fff2be');
        house(-53, 0, .82, '#f77244', '#ffe5ac');
        group(-9, -2, () => {
            path('M-29 0L-16 -103H16L29 0Z', grad(-103, 0, '#ffe6bd', '#fff8db'), '#446274', 2);
            path('M-20 -80H20L23 -56H-23Z M-26 -29H26L29 -5H-29Z', '#f05447');
            path('M5 -102H16L29 0H11Z', '#9a474337');
            box(-7, -23, 14, 23, 6, '#194b64');
            box(-5, -92, 10, 13, 4, '#255e73');
            box(-5, -47, 10, 13, 4, '#255e73');
            box(-23, -110, 46, 10, 3, '#16546c');
            box(-16, -135, 32, 25, 2, '#ffca54', '#194968', 3);
            box(-11, -131, 9, 16, 2, '#fffad1');
            for (const i of [-5, 6])
                line(i, -134, i, -110, '#3c5b6b', 2);
            line(0, -147, 0, -164, '#174b61', 3);
            path('M1 -165L28 -159L1 -153Z', '#fd5749');
            path('M-21 -135Q0 -170 21 -135Z', '#fa5442', '#753f3a', 2);
            path('M-14 -140Q-10 -148 -3 -148', '#ffb15d');
            box(-24, -137, 48, 5, 2, '#193f55');
            for (let i = -24; i <= 24; i += 8)
                line(i, -120, i, -106, '#265067', 1.8);
            line(-25, -120, 25, -120, '#265067');
        });
        rock(-28, 7, .53);
        rock(-64, 5, .45);
        rock(84, 6, .4);
    }, s);
}
function village(x, y, s) {
    group(x, y, () => {
        islandBase(259);
        for (const i of [-130, -114, -61, -2, 56, 119, 137, 204])
            pine(i, -15, 87 + Math.sin(i) * 25);
        house(-15, -29, 1.42, '#ed6241', '#ffedb7');
        house(60, -19, 1.2, '#fc8850', '#fff6ce');
        house(-86, -14, 1.09, '#f06549', '#fff1c9');
        house(136, -8, 1.22, '#d8543f', '#fff4c9');
        pine(-174, -1, 56);
        pine(-25, 0, 61);
        pine(81, -1, 65);
        house(-137, 1, .8, '#fe9856', '#ffc66b');
        house(18, 0, .84, '#e6503c', '#fff7e5');
        house(-62, 0, .83, '#438999', '#fee0a6');
        house(195, 0, .82, '#de6242', '#ffc481');
        for (const q of [-195, -111, -3, 112, 175])
            rock(q, 6, .49);
    }, s);
}
function sail(x, y, s) {
    group(x, y, () => {
        oval(0, 5, 45, 3, '#ceffff');
        line(2, 0, 2, -71, '#5c6670', 2);
        path('M-32 -7L-1 -67V-10Z', '#fffbd9');
        path('M6 -64Q32 -40 29 -8L6 -12Z', '#fffef5');
        path('M6 -35L23 -33L27 -23L6 -26Z', '#ff8d5d');
        path('M-38 -3H37L24 5H-26Z', '#335e72');
        path('M2 -71L-16 -66L2 -63Z', '#fd624b');
        line(-17, 10, 21, 10, '#d5fffb', 3);
    }, s);
}
function water(horizon) {
    box(-2, horizon, W + 4, H - horizon + 2, 0, grad(horizon, 988, '#8dece3', '#33d5cf', '#13b7c4', '#109bb8', '#13739d'));
    const random = rng(961);
    // Long, broken sun reflections close to the horizon.
    for (let i = 0; i < W * .36; i++) {
        const x = random() * W, y = horizon + Math.pow(random(), 2) * 123;
        const a = .35 * (1 - (y - horizon) / 130);
        oval(x, y, 6 + random() * 34, .45 + random() * 1.75, 'rgba(238,255,245,' + a + ')');
    }
    for (let i = 0; i < W * .22; i++) {
        const x = random() * W, y = horizon + 40 + random() * (892 - horizon);
        const a = Math.abs(x - mid) < geo.boardW * .6 ? .46 : 1;
        group(x, y, () => {
            g.globalAlpha = a;
            const col = random() > .5 ? '#b1fff338' : '#007d9b24';
            path('M-35 1 Q-15 -4 -6 -1 T15 0 Q24 -4 38 -1 Q19 0 11 3 Q-12 0 -35 1Z', col);
            if (random() < .4)
                oval(10, 8, 13, 1.8, col);
        }, .32 + random() * .97);
    }
    for (let i = 0; i < 18; i++) {
        const x = random() * W, y = horizon + 15 + random() * (915 - horizon);
        if (Math.abs(x - mid) < geo.boardW * .6)
            continue;
        star(x, y, 4 + random() * 6, '#e5fff5c9');
    }
    for (const [x, y] of [[.08, 435], [.18, 626], [.90, 485], [.72, 707]]) {
        group(W * x, y, () => {
            for (let j = 0; j < 4; j++) {
                group((j % 3) * 39, (j % 2) * 21 + j * 9, () => {
                    path('M-15 0Q-5 -9 10 -1L17 -6V6L10 1Q-5 9 -15 0', '#035e8126');
                }, .6 + random() * .45, .86, -.3);
            }
        }, Math.min(1, W / 980));
    }
}
function leaves(x, y, s, flip = 1) {
    group(x, y, () => {
        for (let i = 0; i < 8; i++) {
            const angle = -1.3 + .37 * i;
            group(0, 0, () => {
                path('M0 0Q-32 -46 -6 -95Q24 -66 0 0', i % 2 ? '#20835d' : '#126957');
                path('M0 0Q-19 -57 -6 -95Q-2 -72 0 0', i % 2 ? '#9dd847' : '#56b74d');
            }, .68 + .25 * Math.cos(i * 5), .75 + .32 * Math.sin(i * 4), angle);
        }
    }, s * flip, s);
}
function palm(x, y, s) {
    group(x, y, () => {
        path('M-10 7Q-7 -107 66 -159L73 -154Q15 -85 20 10Z', '#8a4b34', '#6c432b', 2);
        path('M-3 5Q-4 -94 65 -156Q5 -81 10 5Z', '#d48642');
        for (let i = 1; i < 7; i++)
            line(1 + i * i * 1.1, -i * 20, 16 + i * i * 1.05, -i * 20 + 6, '#6b442e', 4);
        for (let j = 0; j < 8; j++) {
            group(69, -151, () => {
                path('M-4 4 Q48 -67 131 -4 Q113 -7 100 4L85 -7L89 6L73 8L61 -3L63 11L51 13L34 3L35 16L3 8Z', j % 2 ? '#237748' : '#188357', '#126453', 2);
                path('M-3 2Q46 -65 131 -4Q69 -28 -3 2', j % 2 ? '#9fce38' : '#65c43b');
            }, j > 3 ? -1 : 1, .84, (j % 4 - 1.5) * .6 * (j > 3 ? -1 : 1));
        }
        for (const j of [0, 1, 2])
            oval(61 + 12 * j, -146 + 10 * (j % 2), 10, 11, '#a95f26', '#6c402b', 2);
    }, s);
}
function backdrop() {
    const horizon = geo.small ? 230 : 305;
    const scale = clamp((W - 440) / 765, .55, 1.27);
    box(-2, -2, W + 4, horizon + 6, 0, grad(0, horizon, '#54befc', '#84dbff', '#ffe7bb'));
    const sunX = mid + Math.min(464, W * .34);
    oval(sunX, 170, 194, 194, radial(sunX, 170, 194, '#fffed3e0', '#ffffce00'));
    oval(sunX, 170, 51 * scale, 51 * scale, '#fffac0');
    cloud(W * .03, horizon - 138, 1.18);
    cloud(mid - 490, horizon - 126, .65);
    cloud(W * .86, horizon - 109, .87);
    cloud(W * .99, horizon - 161, 1.1);
    const rand = rng(451);
    for (let layer = 0; layer < 2; layer++) {
        for (let x = -110; x < W + 100; x += 120) {
            const h = (42 + rand() * 61) * scale * (layer ? .64 : 1);
            group(x, horizon + 3, () => {
                path('M-169 0Q-77 -18 -49 -63 Q-25 -91 -8 -87 Q21 -111 53 -76 Q100 -18 174 0Z', layer ? '#58b9ae' : '#80cbd7');
                if (layer)
                    path('M-128 -5Q-44 -72 -8 -86Q-53 -29 -47 -7Z', '#88d2c5');
            }, 1, h / 100);
        }
    }
    water(horizon);
    if (!geo.small) {
        const size = clamp((W - 570) / 720, .38, 1.14);
        const shore = (W - geo.boardW) / 2;
        lighthouse(shore * .39, horizon + 43, size);
        village(W - shore * .31, horizon + 33, size * .88);
        if (W > 1060) {
            sail(shore * .7, 411, size * .86);
            sail(W - shore * .71, 378, size * .54);
            sail(W - shore * .28, 474, size);
        }
        for (const [x, y, s] of [[mid - 232, 73, .8], [mid - 268, 45, .51], [mid + 268, 63, .7], [mid + 315, 41, .35], [W * .78, 222, .44], [W * .765, 208, .68]]) {
            if ((y < 100 && (x < 366 || x > W - 290)) || y > 100 && x < mid + geo.boardW / 2 + 20)
                continue;
            group(x, y, () => path('M-17 0Q-6 -2 0 8Q6 -2 18 -1', null, '#2d708e', 3.4), s, s, -.14);
        }
    }
    if (W > 985) {
        const side = Math.min(1.46, (W - 850) / 538);
        group(0, 976, () => {
            path('M-8 -347Q73 -347 106 -220Q118 -163 200 -137Q245 -113 302 18H-8Z', '#45d9d1');
            path('M-8 -317Q48 -302 83 -193Q99 -154 165 -122Q233 -100 267 15H-8Z', '#ffdc87', '#fff6ce', 10);
            rock(9, -226, .92);
            rock(70, -95, 1.63);
            rock(160, -78, 1.1);
            palm(6, -120, 1.34);
            leaves(18, -84, 1.37);
            leaves(128, -30, 1.09);
            rock(24, -43, 1.4);
            rock(91, -23, .74);
        }, side);
        group(W, 976, () => {
            path('M-6 -217Q103 -212 138 -95Q216 -62 229 16H-6', '#8af0df');
            path('M-8 -201Q93 -172 124 -65Q198 -42 218 23H-8Z', '#ffd981', '#fff1c8', 8);
            rock(42, -127, 1.52);
            leaves(2, -112, 1.61);
            leaves(98, -51, 1.12);
            rock(26, -54, 1.6);
        }, -side, side);
        // A second, low headland at the right frames the harbor.
        rock(W - 50 * side, 666, .95 * side);
        rock(W - 117 * side, 698, .56 * side);
        leaves(W - 29 * side, 660, .89 * side);
    }
}
function post(x, y, k = 1) {
    group(x, y, () => {
        oval(0, 5, 26, 10, '#0a41667a');
        box(-17, -41, 34, 45, 7, '#8c452b', '#693923', 3);
        box(-13, -39, 6, 40, 2, '#d97b3a');
        for (let i = 0; i < 3; i++)
            box(-20, -32 + i * 7, 40, 9, 5, '#ffdf90', '#9e5c30', 1.7);
        oval(0, -41, 19, 8, '#ffc976', '#753f2a', 3);
        oval(0, -41, 12, 4.8, null, '#df8442', 1.7);
    }, k);
}
function anchor(x, y, size, color) {
    group(x, y, () => {
        oval(0, -17, 5, 5, null, color, 4);
        line(0, -12, 0, 19, color, 5);
        line(-10, -6, 10, -6, color, 4);
        path('M-18 5Q-15 17 0 19Q16 16 18 5', null, color, 4.4);
        path('M-23 11L-20 -1L-9 6Z M23 11L20 -1L9 6Z', color);
    }, size);
}
function plankFace(x, y, w, h, n) {
    group(x, y, () => {
        const r = rng(n + 556);
        box(0, 0, w, h, 5, grad(0, h, n % 2 ? '#f4ab56' : '#ffc36f', '#d68341'), '#964b2b', 2.5);
        line(5, 3, w - 5, 3, '#ffe99a', 3);
        for (let i = 0; i < 3; i++) {
            const yy = 8 + i * 9 + r() * 5, start = 6 + r() * w * .28;
            line(start, yy, w * (.7 + r() * .2), yy + r() * 3, '#a6572963', 1.8);
        }
        oval(w * .6, 23, 12, 2.6, null, '#a757336b', 1.3);
        for (const a of [10, w - 10])
            oval(a, 10, 2.5, 2.5, '#874b2f');
    });
}
function quay() {
    const { slotW, slotH, dockY, laneWidth, queues, queueStart } = geo;
    // Linked berths: a fixed berth does not slide sideways as neighbors leave.
    const w = slotW * 3 + 16, h = slotH + 12;
    group(mid, dockY, () => {
        box(-w / 2 - 3, -h / 2 + 11, w + 6, h + 1, 20, '#07567487');
        box(-w / 2, -h / 2 + 4, w, h + 2, 19, '#ad5427', '#673a28', 3);
        box(-w / 2, -h / 2, w, h, 19, grad(-h / 2, h / 2, '#ffe192', '#f5a749', '#fcb954'), '#94512d', 3);
        line(-w / 2 + 19, -h / 2 + 3, w / 2 - 19, -h / 2 + 3, '#fff1c5', 3);
        for (let i = 0; i < slots; i++) {
            const x = geo.berthX(i) - mid;
            const bw = slotW - 10, bh = slotH - 10;
            group(x, 0, () => {
                box(-bw / 2, -bh / 2, bw, bh, 14, grad(-bh / 2, bh / 2, '#0d5774', '#1f9fba'), '#7e4124', 3);
                box(-bw / 2 + 2, -bh / 2 + 1, bw - 4, bh - 4, 12, null, '#083d57', 3.5);
                g.setLineDash([9, 8]);
                box(-bw / 2 + 8, -bh / 2 + 9, bw - 16, bh - 17, 9, null, '#b4f8fe96', 2);
                g.setLineDash([]);
                anchor(0, 0, bh / 84, '#91e2ed98');
            });
        }
        for (const x of [-1.5, -.5, .5, 1.5]) {
            for (const y of [-1, 1]) {
                oval(x * slotW, y * (h / 2 - 12), 3.7, 3.7, '#9f5827');
                oval(x * slotW - 1, y * (h / 2 - 12) - 1, 1.9, 1.9, '#fff9ce');
            }
        }
    });
    // Submerged lane guides distinguish the waiting boats from the front row.
    for (let i = 0; i < queues; i++) {
        const x = geo.laneX(i);
        const lw = laneWidth * .91;
        const y = queueStart + 5;
        const rh = geo.rowGap - 3;
        box(x - lw / 2, y, lw, 951 - y, Math.min(32, lw / 3), grad(y, 950, '#54f2d754', '#07578941', '#04366566'));
        box(x - lw / 2, y, lw, rh, Math.min(29, lw / 3), '#6ffff52b', '#acf6eebb', 2.7);
        for (let j = 1; j < geo.depth; j++) {
            const yy = geo.laneY(j);
            oval(x, yy + rh * .32, lw * .4, rh * .095, '#003e622f');
        }
        line(x - lw * .27, y + 3, x + lw * .27, y + 3, '#edfff7', 3.7);
    }
    const smallScale = clamp(laneWidth / 168, .5, 1);
    for (let i = 0; i <= queues; i++) {
        const x = geo.laneX(i - .5);
        line(x, queueStart + 22, x, 948, '#0c577284', 3.7 * smallScale);
        line(x - 1, queueStart + 22, x - 1, 948, '#a0ebdbad', 1.8 * smallScale);
        for (let j = 1; j < geo.depth; j++) {
            const y = queueStart + geo.rowGap * j;
            oval(x, y + 1, 5 * smallScale, 9 * smallScale, '#14657d');
            box(x - 4 * smallScale, y - 7 * smallScale, 8 * smallScale, 14 * smallScale, 3, '#ffde80');
            line(x - 3 * smallScale, y, x + 3 * smallScale, y, '#ff8351', 5 * smallScale);
        }
        group(x, queueStart + 24, () => {
            oval(0, 2, 17, 5, '#09577196');
            oval(0, 0, 17, 5, null, '#b8fffe', 1.8);
            box(-7, -21, 14, 20, 5, '#ff5037', '#704330', 2);
            box(-7, -15, 14, 6, 0, cream);
            box(-11, -7, 22, 7, 4, '#ff6d3b', '#8d3721', 2);
        }, smallScale);
    }
    // A timber pier in the foreground.
    box(-3, 954, W + 6, 54, 0, '#79442c');
    for (let i = 0; i < W / 135 + 2; i++)
        plankFace(i * 135 - 73, 957, 135, 48, i);
    for (let i = 0; i <= queues; i++)
        post(geo.laneX(i - .5), 965, smallScale * .59);
    if (W > 1080) {
        const side = clamp((W - laneWidth * queues) / 2 / 355, .52, 1.12);
        for (const dir of [1, -1])
            group(dir === 1 ? 0 : W, 0, () => {
                path('M-8 924Q51 980 87 907Q159 982 261 922', null, '#864526', 12);
                path('M-8 920Q51 976 87 903Q159 978 261 918', null, '#ffdc91', 7);
                post(87, 960, 1.42);
                post(261, 963, 1.12);
                buoyRing(175, 953, 1.19);
            }, dir * side, 1);
        leaves(W, 1035, 1.48);
        leaves(0, 1021, 1.15);
    }
}
// The number is the remaining cargo space, both in a lane and at the pier.
function drawTug(boat, x, y, scale, selected = false, waiting = false) {
    const c = colors[boat.color];
    group(x, y, () => {
        oval(2, 34, 78, 14, '#0846677a');
        oval(4, 31, 72, 12, '#0642696a');
        if (!waiting) {
            path('M-78 29Q-62 23 -51 32T-20 35Q-3 30 10 34T49 32Q68 23 80 28L71 35Q61 39 48 37T18 40Q3 44 -16 39T-53 38Q-72 42 -78 29', '#a5ffff');
            path('M-72 31L-60 34M-51 39Q-25 43 -16 40M39 39L66 34', null, '#f3fff4', 3.2);
        }
        if (selected) {
            oval(0, 0, 108, 69, radial(0, 0, 97, '#fff8a9', '#ffff9c94', '#ffe77a00'));
            oval(0, 3, 90, 49, null, '#ffffca', 4);
            star(-74, -34, 10);
            star(70, -24, 9);
        }
        // Little pennant, chimney and raised wheelhouse.
        line(-55, -2, -55, -43, ink, 4);
        path('M-55 -43L-78 -38L-55 -30Z', c.main, ink, 2.2);
        box(-40, -45, 18, 42, 4, '#31465e', ink, 3);
        box(-39, -37, 16, 8, 0, c.hi);
        box(-43, -49, 24, 9, 4, '#355671', ink, 3);
        path('M-25 -4L-18 -36H27L39 -4Z', '#fff4ca', ink, 3.4);
        path('M24 -34H29L37 -9H30Z', '#f0b674');
        for (let a = 0; a < 3; a++) {
            box(-15 + a * 15, -31, 11, 15, 3, grad(-33, -16, '#144469', '#52c1da'), ink, 2.3);
            line(-13 + a * 15, -23, -8 + a * 15, -28, '#95effe', 2);
        }
        box(-26, -44, 60, 10, 5, c.main, ink, 3);
        line(-20, -41, 25, -41, c.hi, 2.8);
        box(54, -23, 7, 16, 3, '#e4f1ed', ink, 2.5);
        line(47, -21, 74, -21, ink, 3.6);
        // Candy enamel hull and two round brass portholes.
        path('M-77 -9H38Q54 -9 80 -17Q77 12 56 29Q49 37 32 37H-46Q-63 37 -69 19Z', grad(-15, 36, c.hi, c.main, c.main, c.shade), ink, 4);
        path('M-73 -6H42L76 -13', null, c.hi, 4);
        path('M-65 22Q-48 29 5 27H54L65 16Q52 36 37 36H-44Q-57 34 -65 22Z', c.shade);
        path('M-63 25Q-49 30 -30 30H36Q51 30 63 20', null, '#ffecd0', 3.8);
        for (const a of [-48, 47]) {
            oval(a, 10, 9, 9, '#fff2a1', ink, 2.6);
            oval(a, 10, 6, 6, '#264866');
            oval(a - 2, 8, 2.7, 2, '#96e8ff');
        }
        label(String(boat.need), 0, 8, scale < .58 ? 39 : 34, '#fffffa', 1000, c.deep, 5.6);
        if (waiting) {
            path('M-76 -8L-69 19Q-63 36 -45 36H35Q68 35 80 -16Q53 -9 34 -9Z', '#1535601f');
        }
    }, scale);
}
function turnAnimation(turn, lane) {
    const n = turn.pickups.length;
    const travel = 185, sweep = n > 1 ? Math.min(870, Math.round(90 * Math.sqrt(n - 1))) : 0;
    const fall = n ? 415 : 0, settle = n ? 135 : 0;
    const leave = turn.next.dock.length === current.dock.length + 1 ? 45 : 220;
    // Preserve the pickup order. Pause briefly between colors, and compress long
    // cascades so a large board doesn't keep the controls locked for many seconds.
    const release = [];
    let weight = 0;
    turn.pickups.forEach((p, i) => {
        if (i)
            weight += p.slot === turn.pickups[i - 1].slot ? 1 : 2.45;
        release.push(weight);
    });
    for (let i = 0; i < n; i++)
        release[i] = travel + sweep * release[i] / Math.max(1, weight);
    const duration = travel + sweep + fall + settle + leave;
    return { turn, lane, travel, sweep, fall, release, settle, leave, duration, start: performance.now() };
}
function displayAt(now) {
    const a = motion;
    const d = { floor: [...current.floor], dock: current.dock.map(v => ({ ...v })),
        count: current.collected, arrived: 0, sent: 0, elapsed: 0, sailing: 0, leaving: 0,
        firstHit: Array(slots).fill(Infinity), lastHit: Array(slots).fill(-Infinity) };
    if (!a)
        return d;
    const { turn, travel, sweep, fall, leave } = a;
    d.elapsed = Math.max(now - a.start, 0);
    d.sailing = ease(d.elapsed / travel);
    d.leaving = ease((d.elapsed - travel - sweep - fall - a.settle) / leave);
    d.dock.push({ ...turn.entered });
    if (turn.pickups.length) {
        for (let i = 0; i < turn.pickups.length && a.release[i] <= d.elapsed; i++) {
            const drop = turn.pickups[i];
            d.sent++;
            d.floor[drop.x]--;
            const hit = a.release[i] + fall;
            if (hit <= d.elapsed) {
                d.dock.find(v => v.slot === drop.slot).need--;
                d.arrived++;
                d.firstHit[drop.slot] = Math.min(d.firstHit[drop.slot], hit);
                d.lastHit[drop.slot] = hit;
            }
        }
        d.count += d.arrived;
    }
    return d;
}
function drawTiles(d, focusColor) {
    const { boardW: w, boardH: h, top, tileW: tw, tileH: th } = geo;
    const s = geo.small ? .78 : 1;
    const x = mid - w / 2;
    const art = levels[stage].art;
    box(x - 22 * s, top - 10 * s, w + 44 * s, h + 41 * s, 23 * s, '#063b6266');
    box(x - 22 * s, top - 21 * s, w + 44 * s, h + 45 * s, 23 * s, '#a96032', '#153f58', 4 * s);
    box(x - 22 * s, top - 23 * s, w + 44 * s, h + 42 * s, 22 * s, grad(top - 15, top + h, '#fff2c6', '#ffcc75', '#f09034'), '#653f2b', 2 * s);
    line(x, top - 19 * s, x + w, top - 19 * s, '#fffff1', 3 * s);
    box(x - 11 * s, top - 11 * s, w + 22 * s, h + 22 * s, 12 * s, '#0b324b', '#975222', 3.5 * s);
    box(x - 2, top - 2, w + 4, h + 4, 5, grad(top, top + h, '#124864', '#116484'));
    for (const bx of [x - 12 * s, x + w + 12 * s]) {
        for (const by of [top - 13 * s, top + h + 10 * s]) {
            oval(bx, by, 4.4 * s, 4.4 * s, '#ab6833', '#86542f', 1.6);
            line(bx - 1.6 * s, by - 2 * s, bx + 1.6 * s, by + 1.4 * s, '#fee39d', 1.6);
        }
    }
    const small = Math.min(tw, th), r = small * .17;
    // Draw the bevels once, then reveal only the occupied part of each column.
    const tiles = paintedTiles(geo, art);
    const px = tiles.width / w, py = tiles.height / h;
    for (let i = 0; i < d.floor.length; i++) {
        const j = d.floor[i], cx = geo.tileX(i);
        const left = Math.round(i * tw * px), right = Math.round((i + 1) * tw * px);
        const bottom = Math.round((j + 1) * th * py);
        if (bottom) {
            g.drawImage(tiles, left, 0, right - left, bottom, x + left / px, top, (right - left) / px, bottom / py);
        }
        for (let k = j + 1; k < art.length; k++)
            oval(cx, geo.tileY(k), small * .065, small * .065, '#ffffff22');
        if (j < 0)
            continue;
        const cy = geo.tileY(j), p = colors[art[j][i]], lit = focusColor === art[j][i];
        if (focusColor) {
            const limit = lit ? j : j + 1;
            if (limit)
                rectShade(cx - tw / 2, top, tw, limit * th);
        }
        if (lit) {
            box(cx - tw * .46, cy - th * .46, tw * .92, th * .92, r, '#ffffcd33', '#fffcef', Math.min(2.7, small * .13));
            star(cx, cy, small * .33);
        }
        else {
            line(cx - tw * .26, cy + th * .34, cx + tw * .26, cy + th * .34, p.deep, Math.max(2.2, th * .16));
            line(cx - tw * .26, cy + th * .29, cx + tw * .26, cy + th * .29, '#fffee9', Math.max(1.55, th * .115));
        }
    }
    // Catch the light just before the next exposed tile breaks free.
    if (motion)
        for (let i = d.sent; i < motion.release.length; i++) {
            const wait = motion.release[i] - d.elapsed;
            if (wait > 90)
                break;
            const p = motion.turn.pickups[i];
            if (d.floor[p.x] !== p.y)
                continue;
            g.save();
            g.globalAlpha = .72 * (1 - wait / 90);
            box(geo.tileX(p.x) - tw * .46, geo.tileY(p.y) - th * .46, tw * .92, th * .92, r, '#ffffec77', '#ffffff', 1.7);
            g.restore();
        }
    const ratio = d.count / (art.length * art[0].length);
    const pw = w * .72;
    box(mid - pw / 2, top + h + 11 * s, pw, 8 * s, 4 * s, ink);
    if (ratio > 0)
        box(mid - pw / 2 + 1, top + h + 11 * s + 1, (pw - 2) * ratio, 8 * s - 2, 3 * s, '#7dff9c');
}
let tileCache;
function paintedTiles(layout, art) {
    if (tileCache?.layout === layout)
        return tileCache.image;
    const image = document.createElement('canvas');
    // Supersample small tiles so their rounded edges survive on narrow displays.
    const k = Math.min(4, Math.max(1.65, pixel * 1.25));
    const { boardW: w, boardH: h, tileW: tw, tileH: th } = layout;
    image.width = Math.round(w * k);
    image.height = Math.round(h * k);
    const saved = g;
    g = image.getContext('2d');
    g.setTransform(image.width / w, 0, 0, image.height / h, 0, 0);
    const pad = Math.max(.38, tw * .031), a = tw - pad * 2, b = th - pad * 2, r = Math.min(a, b) * .16;
    for (let j = 0; j < art.length; j++)
        for (let i = 0; i < art[j].length; i++) {
            const x = i * tw + pad, y = j * th + pad, c = colors[art[j][i]];
            box(x, y, a, b, r, c.shade);
            box(x, y, a, b * .89, r, c.main);
            box(x + a * .09, y + b * .055, a * .82, b * .094, r, c.hi);
        }
    g = saved;
    tileCache = { layout, image };
    return image;
}
function rectShade(x, y, w, h) {
    g.fillStyle = '#09254e58';
    g.fillRect(x, y, w, h);
}
// A bead starts vertically under its own cell, fans out and then funnels
// into the waiting boat. The trail samples the exact same moving curve.
function beadPoint(p, i, t) {
    const sx = geo.tileX(p.x), sy = geo.tileY(p.y), ex = geo.berthX(p.slot);
    const ey = geo.dockY - 29 * geo.dockSize;
    const arch = Math.sin(Math.PI * t), curl = Math.sin(i * 2.4 + p.y * 1.3);
    const sideways = ease(t * t * .53 + t * .47);
    const x = mix(sx, ex, sideways) + arch * (curl * 22 + Math.sin(i * 9.3) * 10 * t);
    const y = mix(sy, ey, t * (.18 + .82 * t)) + arch * (curl * 8 + 5);
    return { x, y };
}
function drawDrops(d) {
    const a = motion;
    if (!a)
        return;
    const { pickups } = a.turn;
    const unit = Math.min(geo.tileW, geo.tileH);
    const pieces = d.sent - d.arrived;
    const crowd = Math.max(.58, Math.min(1, Math.sqrt(24 / Math.max(1, pieces))));
    for (let i = d.arrived; i < d.sent; i++) {
        const p = pickups[i], c = colors[p.color];
        const t = clamp((d.elapsed - a.release[i]) / a.fall);
        const { x, y } = beadPoint(p, i, t);
        const prev = beadPoint(p, i, Math.max(0, t - .062));
        const tail = beadPoint(p, i, Math.max(0, t - .146));
        const speed = Math.hypot(x - prev.x, y - prev.y);
        const angle = Math.atan2(y - prev.y, x - prev.x) - Math.PI / 2;
        const size = mix(unit * .89, clamp(unit * .71, 9, 16) * crowd, ease(t * 4)) * (1 - .26 * t);
        const squeeze = clamp(speed / 37, 0, 1);
        if (t > .06) {
            g.save();
            g.beginPath();
            g.moveTo(tail.x, tail.y);
            g.quadraticCurveTo(prev.x, prev.y, x, y);
            g.lineWidth = size * .72;
            g.strokeStyle = c.main + '73';
            g.stroke();
            g.lineWidth = size * .28;
            g.strokeStyle = c.hi + 'ba';
            g.stroke();
            g.restore();
        }
        if (t < .2) {
            const l = t / .2;
            g.save();
            g.globalAlpha = 1 - l;
            oval(geo.tileX(p.x), geo.tileY(p.y), unit * (.32 + .42 * l), unit * (.32 + .32 * l), null, c.hi, 1.8);
            g.restore();
        }
        group(x, y, () => {
            const round = size * (.19 + .3 * ease(t * 3));
            box(-size * .5, -size * .5, size, size, round, c.shade, '#fffed5cc', Math.min(size * .12, 1.5));
            box(-size * .45, -size * .5, size * .9, size * .81, round, c.main);
            oval(-size * .16, -size * .22, size * .17, size * .11, '#fffff1');
        }, 1 - .16 * squeeze, 1 + .34 * squeeze, angle * ease(t * 3));
    }
    // Keep splashes anchored at the receiving slot even when several ships fill.
    for (let i = d.arrived - 1; i >= 0; i--) {
        const p = pickups[i], elapsed = d.elapsed - a.release[i] - a.fall;
        if (elapsed >= 215)
            break;
        const t = elapsed / 215, fade = 1 - t, scale = geo.dockSize;
        const x = geo.berthX(p.slot), y = geo.dockY - 29 * scale, c = colors[p.color];
        const finalForSlot = d.lastHit[p.slot] === a.release[i] + a.fall;
        if (!finalForSlot && i % 3 !== 0)
            continue;
        g.save();
        g.globalAlpha = fade;
        if (finalForSlot) {
            oval(x, y, scale * (15 + 37 * t), scale * (6 + 10 * t), '#ffffff3a', '#fff5b7', 2.5 * fade);
            star(x, y, scale * (11 + 8 * fade), '#fff4ad');
        }
        for (const side of [-1, 1]) {
            const dir = side * (.62 + .35 * Math.sin(i * 4.3 + side));
            const dx = x + dir * (12 + 70 * t) * scale;
            const dy = y - scale * (17 + 21 * Math.abs(dir)) * 4 * t * (1 - t);
            if ((i + side) % 3 === 0)
                star(dx, dy, scale * (4 + 6 * fade), '#fff6c7');
            else
                oval(dx, dy, scale * (2 + 3.4 * fade), scale * (2 + 4 * fade), c.main, '#fffdee', 1.5);
        }
        g.restore();
    }
}
function vessels(d) {
    current.lanes.forEach((q, i) => {
        const moving = motion?.lane === i;
        for (let j = q.length - 1; j >= 0; j--) {
            if (!j && moving)
                continue;
            const isFront = j === 0;
            const selected = isFront && highlight === i && !motion;
            const factor = moving ? d.sailing : 0;
            const size = geo.boatSize * (isFront ? (selected ? 1.05 : 1) : .87 + (j === 1 ? .13 * factor : 0));
            const x = geo.laneX(i), y = geo.laneY(j - factor) + (selected ? -4 : 0);
            drawTug(q[j], x, y, size, selected, !isFront);
        }
    });
    d.dock.forEach(boat => {
        const arrived = motion?.turn.entered.id === boat.id;
        const travel = arrived ? d.sailing : 1;
        const from = geo.laneX(motion?.lane ?? 0);
        const leave = boat.need === 0 ? d.leaving : 0;
        const x = mix(from, geo.berthX(boat.slot), travel) + leave * (boat.slot === 0 ? -1 : 1) * (geo.slotW * 1.4);
        const size = mix(geo.boatSize, geo.dockSize, travel) * (1 - leave * .38);
        const age = d.elapsed - d.lastHit[boat.slot];
        const pulse = clamp(1 - age / 225);
        const phase = pulse ? (d.elapsed - d.firstHit[boat.slot]) / 175 * Math.PI * 2 : 0;
        const sway = pulse * Math.sin(phase) * .048;
        const sink = pulse * (4 + 5 * Math.sin(phase)) * size;
        const y = mix(geo.laneY(0), geo.dockY, travel) - Math.sin(travel * Math.PI) * 23 - leave * 21 + sink;
        if (pulse) {
            oval(x, y + 29 * size, (76 + 13 * (1 - pulse)) * size, 12 * size, null, '#b9fffcbb', 2.7 * size);
            oval(x, y - 9 * size, 65 * size, 52 * size, radial(x, y - 9 * size, 57 * size, colors[boat.color].hi + 'cf', '#ffffef00'));
        }
        if (boat.need === 0) {
            oval(x, y + 24, 69 * size, 20 * size, '#e6fff8b3');
            star(x + 38 * size, y - 38 * size, 12 * size);
            star(x - 54 * size, y - 27 * size, 9 * size, '#ffef88');
        }
        g.save();
        g.globalAlpha = 1 - leave;
        group(x, y, () => drawTug(boat, 0, 0, size), 1 + sway * .6, 1 - sway * .6, sway);
        g.restore();
    });
    drawDrops(d);
}
function advice() {
    const scale = Math.min(1, (W - 24) / 548);
    const badgeScale = Math.min(1, W / 550);
    g.save();
    if (motion && motion.turn.pickups.length) {
        const elapsed = performance.now() - motion.start;
        g.globalAlpha = 1 - .82 * clamp(Math.min((motion.duration - elapsed) / 120, elapsed / 150));
    }
    group(mid, geo.edge + 42, () => {
        box(-75, -16, 150, 34, 16, '#004362aa');
        box(-75, -19, 150, 34, 16, '#0b5872', '#ffe9ab', 2);
        anchor(-48, -2, .49, cream);
        label('临时泊位', 13, -3, 19, cream);
    }, badgeScale);
    g.restore();
    if (mode === 'study' || current.result !== 'playing')
        return;
    const sentence = notice || '点前排小船，收集每列底部的同色块';
    group(mid, geo.guideY, () => {
        box(-256, -22, 512, 46, 22, '#05466680');
        box(-257, -25, 514, 45, 21, '#fff3cf', '#13708d', 3);
        for (const x of [-235, 235])
            oval(x, -2, 4.6, 4.6, '#ffb229', '#c17525', 1.7);
        label(sentence, 0, -4, 22, ink, 800);
    }, scale);
}
function brand() {
    const small = geo.small;
    const sz = small ? Math.min(.75, W / 534) : geo.headScale;
    const offset = small ? 0 : 42 * geo.headScale * clamp((1160 - W) / 100);
    group(mid + offset, small ? 101 : 54, () => {
        group(-160, -2, () => {
            path('M-20 28C-63 -7 -11 -64 29 -27Q53 0 24 4Q10 7 17 22Q14 49 -20 28Z', '#a8602c', ink, 6);
            path('M-20 22C-60 -13 -10 -61 28 -29Q49 -7 22 -1Q4 0 12 17Q14 42 -20 22Z', '#ffda83', '#fff3bb', 2);
            for (const [x, y, c] of [[-19, 10, 'R'], [-21, -10, 'Y'], [-7, -25, 'G'], [14, -23, 'B']]) {
                oval(x, y, 8, 8, colors[c].main, colors[c].shade, 2);
                oval(x - 2, y - 3, 3, 2, '#ffffff94');
            }
            group(22, 7, () => {
                path('M-5 -21Q0 -42 6 -21L9 26H-8Z', '#f68c30', ink, 3);
                box(-9, 16, 18, 12, 2, '#d1e3e4', ink, 2.8);
                path('M-9 27H9Q17 43 -3 49Q-16 43 -9 27', '#ff4e55', ink, 3);
            }, .84, .84, .72);
        }, 1, 1, -.26);
        const word = '彩绘港湾';
        for (const layer of [0, 1, 2]) {
            for (let i = 0; i < 4; i++) {
                group(-79 + 69 * i, i === 0 || i === 3 ? 2 : -2, () => {
                    if (layer === 0)
                        label(word[i], 0, 5, 63, ink, 1000, ink, 16);
                    if (layer === 1)
                        label(word[i], 0, -1, 63, ink, 1000, ink, 13);
                    if (layer === 2)
                        label(word[i], 0, -3, 63, grad(-29, 29, '#fffefa', '#fff6d5', '#ffdb6d'), 1000, '#fff4d9', 2);
                }, 1, 1, (i - 1.5) * .062);
            }
        }
        star(186, -17, 15, ink);
        star(186, -17, 11, '#ffed63');
        star(178, 11, 10, ink);
        star(178, 11, 7, '#fffdae');
    }, sz);
}
function hud() {
    brand();
    const { hudLeft, hudWidth, toolY, toolGap, toolX, small } = geo;
    group(hudLeft, toolY, () => {
        box(0, -32, 310, 72, 34, '#0d344d');
        box(0, -36, 310, 69, 33, '#fff2c9', ink, 3.3);
        box(5, -31, 300, 59, 30, grad(-30, 27, '#17648a', '#0b4562'), ink, 2);
        label('第 ' + (stage + 1) + ' 关', 64, -4, 26, '#ffde63', 900);
        line(116, -18, 116, 14, '#70b6c3', 2);
        label(levels[stage].name, 194, -4, 26, cream, 800);
        path('M269 -7L278 3L287 -7', null, cream, 4.8);
    }, hudWidth / 310);
    for (let i = 0; i < 3; i++) {
        group(toolX(i), toolY, () => {
            oval(0, 3, 31, 31, ink, ink, 3);
            oval(0, -2, 31, 31, grad(-30, 25, '#fffdf3', '#ffe2a6'), ink, 3.4);
            oval(0, -3, 25, 24, null, '#fffaf0', 2);
            if (i === 0) {
                path('M12 -10A14 14 0 1 1 -4 -16', null, ink, 4.4);
                path('M-9 -24L4 -16L-9 -8Z', ink);
            }
            else if (i === 1) {
                path('M-16 -8H-10L0 -16V12L-10 4H-16Z', ink, ink, 2);
                if (muted) {
                    line(6, -8, 16, 3, ink, 3.8);
                    line(6, 3, 16, -8, ink, 3.8);
                }
                else
                    path('M6 -9Q12 -2 6 5M12 -14Q23 -2 12 10', null, ink, 3.4);
            }
            else
                label('?', 0, -4, 36, ink, 1000);
        }, toolGap / 76);
    }
}
const modalScale = () => Math.min(1, W / 625);
function sheet(height) {
    const y = -height / 2;
    box(-277, y + 18, 554, height, 42, '#052e4977');
    box(-277, y + 7, 554, height, 42, '#da8835', ink, 6);
    box(-277, y, 554, height - 5, 42, grad(y, -y, '#fffef6', '#fff0c8'), ink, 5);
    box(-263, y + 13, 526, height - 31, 33, null, '#ecbe72', 2);
    buoyRing(0, y - 2, 1.18);
    for (const dir of [-1, 1]) {
        star(dir * 78, y - 7, 13, '#ffde4b');
        star(dir * 121, y - 28, 8, cream);
    }
}
function panelButton(text, x, y, w, secondary = false) {
    group(x, y, () => {
        box(-w / 2, -30, w, 71, 22, secondary ? '#af632b' : '#0c5b6e', ink, 3);
        box(-w / 2, -36, w, 70, 22, secondary ? grad(-34, 34, '#ffde61', '#ffaf2e') : grad(-35, 33, '#22c4bb', '#008f9e'), ink, 3.4);
        line(-w / 2 + 22, -30, w / 2 - 22, -30, '#ffffff73', 3.3);
        label(text, 0, -3, 28, secondary ? ink : cream, 850);
    });
}
function selector() {
    sheet(721);
    label('选择关卡', 0, -273, 44, ink, 950);
    for (let i = 0; i < levels.length; i++) {
        group(0, -172 + i * 94, () => {
            const l = levels[i], active = stage === i;
            box(-224, -36, 448, 78, 16, active ? '#0b818f' : '#dfaf69');
            box(-224, -41, 448, 77, 16, active ? '#d7f6ed' : '#fffcf3', active ? '#007887' : '#e2b472', 2.7);
            const s = 58 / l.art[0].length;
            l.art.forEach((row, j) => [...row].forEach((c, k) => {
                g.fillStyle = colors[c].main;
                g.fillRect(-205 + s * k, -3 + (j - l.art.length / 2) * s, s + .55, s + .55);
            }));
            label((i + 1) + '  ' + l.name, -33, -5, 26, ink, 800);
            const badge = cleared.has(i) ? '已通关' : ['入门', '进阶', '挑战', '困难', '极难'][i];
            label(badge, 125, -4, 22, cleared.has(i) ? '#007887' : i > 2 ? '#b04929' : '#145d78', 700);
            path('M183 -11L191 -3L183 5', null, ink, 4);
        });
    }
    panelButton('返回', 0, 291, 265);
}
function ruleSheet() {
    sheet(714);
    label('出航指南', 0, -275, 43, ink, 950);
    const items = [
        ['点前排小船', '按住看同色块，松开出船，移开取消。'],
        ['收空画布就过关', '每列带白线的底格可被同色船收走。'],
        ['看船身数字', '数字是还缺的格数，装满就离港。'],
        ['留出空位', '先来的船先收，新露出的同色格也算。', '收集后仍占满三个泊位就会堵港。']
    ];
    items.forEach(([heading, ...lines], i) => {
        group(-207, -198 + 103 * i, () => {
            oval(0, 0, 19, 19, '#007d8a');
            label(String(i + 1), 0, -1, 21, cream);
            g.save();
            g.font = '900 27px ' + font;
            g.fillStyle = ink;
            g.textAlign = 'left';
            g.textBaseline = 'middle';
            g.fillText(heading, 33, -1);
            g.font = '600 22px ' + font;
            g.fillStyle = '#27516a';
            lines.forEach((l, j) => g.fillText(l, 33, 37 + j * 31));
            g.restore();
        });
    });
    panelButton('知道了', 0, 281, 277);
}
function overlay() {
    if (mode === 'playing')
        return;
    if (mode === 'study') {
        group(mid, geo.guideY, () => panelButton('重新挑战', 0, 0, 280, true), modalScale() * .86);
        return;
    }
    box(-1, -1, W + 2, H + 2, 0, '#062e4da3');
    group(mid, 495, () => {
        if (mode === 'choose') {
            selector();
            return;
        }
        if (mode === 'rules') {
            ruleSheet();
            return;
        }
        const won = mode === 'won', done = mode === 'finished', last = stage === levels.length - 1;
        const hint = [
            '留一个空位，派船去收挡路的颜色',
            '新露出的颜色能帮泊位里的船装满',
            '试着先放走泊位里的船，再收大块颜色',
            '同色船容量不同，想想哪艘能先离港',
            '看看船后面的队伍，下一艘可能更关键'
        ][stage];
        sheet(422);
        label(done ? '挑战结束' : won ? '颜料收齐！' : '港口堵住了', 0, -121, 44, ink, 950);
        label(done ? '本次完成 ' + cleared.size + ' / ' + levels.length + ' 幅画' : won ?
            levels[stage].name + '  ·  收集 ' + current.collected + ' 格' :
            '三艘船都没装满，已收集 ' + current.collected + ' 格', 0, -50, 26, won ? '#006d79' : '#2c5368', 800);
        label(done ? '谢谢你来彩绘港湾！' : won ?
            '第 ' + (stage + 1) + ' 关  ·  共派出 ' + current.moves + ' 艘船' :
            hint, 0, 4, 23, '#486676', 650);
        if (done) {
            panelButton('从头开始', 0, 107, 285);
        }
        else {
            panelButton(won ? '再玩一次' : '查看局面', -119, 100, 217, true);
            panelButton(won ? (last ? '结束' : '下一关') : '重新挑战', 119, 100, 217);
            label('选择关卡', 0, 168, 21, '#295467', 750);
        }
    }, modalScale());
}
let stage = 0;
let current = openBay(levels[stage]);
let motion = null;
let highlight = null;
let notice = '';
let mode = 'playing';
let previous = 'playing';
let muted = false;
const cleared = new Set();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const readout = document.getElementById('readout');
const preview = document.getElementById('preview');
const buttons = new Map();
let controls = [];
let frame = 0, hintTimer = 0;
let audioContext;
// All sounds are short notes synthesized on a user action, with no audio assets.
function tones(...notes) {
    if (muted || !window.AudioContext)
        return;
    try {
        const ctx = audioContext ?? (audioContext = new AudioContext());
        if (ctx.state === 'suspended')
            void ctx.resume().catch(() => { });
        notes.forEach((hz, i) => {
            const t = ctx.currentTime + i * .087;
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.frequency.value = hz;
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(.067, t + .012);
            gain.gain.exponentialRampToValueAtTime(.0001, t + .22);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + .23);
        });
    }
    catch {
        muted = true;
    }
}
function render(now = performance.now()) {
    g.drawImage(scenery, 0, 0, W, H);
    const d = displayAt(now);
    drawTiles(d, highlight !== null && !motion ? current.lanes[highlight]?.[0]?.color : undefined);
    advice();
    vessels(d);
    hud();
    overlay();
}
function tick(now) {
    frame = 0;
    if (!motion)
        return;
    if (!reducedMotion.matches && now - motion.start < motion.duration) {
        render(now);
        frame = requestAnimationFrame(tick);
        return;
    }
    const turn = motion.turn;
    motion = null;
    current = turn.next;
    mode = current.result;
    if (mode === 'won') {
        cleared.add(stage);
        tones(523, 659, 784, 1046);
    }
    else if (mode === 'lost')
        tones(349, 294, 220);
    else if (!current.dock.some(v => v.id === turn.entered.id))
        tones(784, 988);
    else if (turn.pickups.length)
        tones(587);
    sync();
}
function dispatchBoat(i) {
    if (mode !== 'playing' || motion)
        return;
    const turn = sailOut(levels[stage], current, i);
    if (!turn)
        return;
    tones(392);
    motion = turnAnimation(turn, i);
    sync();
    frame = requestAnimationFrame(tick);
}
function startLevel(i) {
    cancelAnimationFrame(frame);
    frame = 0;
    motion = null;
    stage = i;
    mode = 'playing';
    current = openBay(levels[i]);
    initializeView(levels[i]);
    sync();
}
function show(next) {
    if (motion)
        return;
    if (next === 'choose' || next === 'rules')
        previous = mode;
    mode = next;
    sync();
}
function actions() {
    const list = [];
    function add(id, text, x, y, w, h, click, lane) {
        list.push({ id, text, x, y, w, h, click, lane });
    }
    const s = modalScale(), last = stage === levels.length - 1;
    const popup = (id, text, x, y, w, h, click) => add(id, text, mid + x * s, 495 + y * s, w * s, h * s, click);
    if (mode === 'playing' || mode === 'study') {
        const { hudLeft, hudWidth, toolY, toolGap, toolX, laneX, laneY, laneWidth, rowGap } = geo;
        add('stages', '选择关卡', hudLeft + hudWidth / 2, toolY, hudWidth, hudWidth * .24, () => show('choose'));
        const side = toolGap * .94;
        add('restart', '重新开始', toolX(0), toolY, side, side, () => startLevel(stage));
        add('sound', muted ? '开启音效' : '关闭音效', toolX(1), toolY, side, side, () => {
            muted = !muted;
            tones(659, 784);
            sync();
        });
        add('help', '出航指南', toolX(2), toolY, side, side, () => show('rules'));
        if (mode === 'study')
            add('retry', '重新挑战', mid, geo.guideY, 241 * s, 62 * s, () => startLevel(stage));
        else
            current.lanes.forEach(([v], i) => {
                if (!v)
                    return;
                const description = '第 ' + (i + 1) + ' 列，' + colors[v.color].name + '船，需 ' + v.need + ' 格';
                add('lane-' + (i + 1), description, laneX(i), laneY(0), laneWidth * .96, rowGap, () => dispatchBoat(i), i);
            });
    }
    else if (mode === 'choose') {
        levels.forEach((l, i) => popup('level-' + (i + 1), '第 ' + (i + 1) + ' 关 ' + l.name, 0, -172 + i * 94, 448, 78, () => startLevel(i)));
        popup('back', '返回', 0, 291, 265, 74, () => show(previous));
    }
    else if (mode === 'rules') {
        popup('back', '知道了', 0, 281, 277, 74, () => show(previous));
    }
    else if (mode === 'finished') {
        popup('again', '从头开始', 0, 107, 285, 74, () => { cleared.clear(); startLevel(0); });
    }
    else {
        if (mode === 'won') {
            popup('retry', '再玩一次', -119, 100, 217, 74, () => startLevel(stage));
            popup('next', last ? '结束' : '下一关', 119, 100, 217, 74, () => last ? show('finished') : startLevel(stage + 1));
        }
        else {
            popup('study', '查看局面', -119, 100, 217, 74, () => show('study'));
            popup('retry', '重新挑战', 119, 100, 217, 74, () => startLevel(stage));
        }
        popup('stages', '选择关卡', 0, 168, 180, 48, () => show('choose'));
    }
    return list;
}
function setHighlight(i) {
    if (motion || mode !== 'playing' || highlight === i)
        return;
    highlight = i;
    if (i !== null) {
        const v = current.lanes[i][0];
        preview.textContent = '正在预览' + colors[v.color].name + '色船';
    }
    else
        preview.textContent = '';
    render();
}
function mountButton(id) {
    const b = document.createElement('button');
    b.id = id;
    b.type = 'button';
    const action = () => controls.find(c => c.id === id);
    const focus = () => setHighlight(action()?.lane ?? null);
    const blur = () => setHighlight(null);
    b.addEventListener('pointerenter', focus);
    b.addEventListener('pointerdown', focus);
    b.addEventListener('pointerleave', blur);
    b.addEventListener('pointercancel', blur);
    b.addEventListener('focus', focus);
    b.addEventListener('blur', blur);
    b.addEventListener('click', e => {
        if (b.disabled)
            return;
        // Touch devices implicitly capture pointer events. Dragging off cancels.
        const r = b.getBoundingClientRect();
        if (e.detail && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) {
            blur();
            return;
        }
        action()?.click();
    });
    buttons.set(id, b);
    port.append(b);
    return b;
}
function sync() {
    highlight = null;
    preview.textContent = '';
    clearTimeout(hintTimer);
    notice = '';
    controls = actions();
    for (const [id, b] of buttons) {
        if (!controls.some(c => c.id === id)) {
            buttons.delete(id);
            b.remove();
        }
    }
    for (const c of controls) {
        const b = buttons.get(c.id) ?? mountButton(c.id);
        b.setAttribute('aria-label', c.text);
        b.disabled = !!motion && c.id !== 'restart' && c.id !== 'sound';
        const style = b.style;
        style.left = (c.x - c.w / 2) / W * 100 + '%';
        style.top = (c.y - c.h / 2) / H * 100 + '%';
        style.width = c.w / W * 100 + '%';
        style.height = c.h / H * 100 + '%';
        style.borderRadius = ['restart', 'sound', 'help'].includes(c.id) ? '50%' : '14px';
    }
    const l = levels[stage];
    port.dataset.mode = motion ? 'moving' : mode;
    port.dataset.stage = String(stage + 1);
    port.dataset.moves = String(current.moves);
    port.dataset.collected = String(current.collected);
    port.dataset.docked = String(current.dock.length);
    const status = { won: '颜料收齐', lost: '港口堵住了', playing: '选择前排小船', study: '查看堵港局面',
        finished: '挑战结束', rules: '点前排小船，收集每列底部的同色块。船身数字归零后离港。三艘未满的船占满泊位就会堵港。', choose: '选择关卡' };
    const dock = current.dock.map(v => colors[v.color].name + '船').join('，');
    readout.textContent = '第 ' + (stage + 1) + ' 关 ' + l.name + '。' + status[mode] + (dock ? '。停靠中，' + dock : '');
    render();
}
surface.addEventListener('pointerdown', ev => {
    if (mode !== 'playing' || motion)
        return;
    const y = ev.offsetY / surface.clientHeight * H;
    if (y < geo.queueStart)
        return;
    notice = '只能派出每列最前面的小船';
    clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => { notice = ''; render(); }, 1350);
    render();
});
window.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && (mode === 'choose' || mode === 'rules'))
        show(previous);
    else if (ev.key === 'Escape' && mode === 'study')
        show('lost');
});
window.addEventListener('resize', () => {
    initializeView(levels[stage]);
    sync();
});
startLevel(0);
