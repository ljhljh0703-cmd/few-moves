var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
import { DurableObject } from "cloudflare:workers";

// ../src/coop-levels.json
var coop_levels_default = [{ walls: "#########.....###......##......###.#...##......##....#.#########", pieces: [46, 44], goals: [13, 52], par: 3 }, { walls: "#########....#.##......##....####.##..###....#####...#.#########", pieces: [44, 12], goals: [22, 41], par: 4 }, { walls: "#########...#..##.....###......##.#....###.....##......#########", pieces: [18, 35], goals: [13, 54], par: 4 }, { walls: "#########....#.##..#.####......###.....###.#...##....#.#########", pieces: [35, 17], goals: [50, 42], par: 4 }, { walls: "#########...#..##......##......##......##.#....###...#.#########", pieces: [35, 27], goals: [50, 9], par: 4 }, { walls: "#########..#..###....#.##....####......##..#...###.....#########", pieces: [27, 38], goals: [25, 50], par: 4 }, { walls: "#########...#.####.#...##.#..####.#....##.#....##......#########", pieces: [52, 35], goals: [54, 28], par: 4 }, { walls: "#########..#...##....#.##..##..##...#..####....##...#..#########", pieces: [10, 14], goals: [33, 20], par: 4 }, { walls: "#########..##..##.#....###.#...###.....###.....##..#...#########", pieces: [21, 45], goals: [53, 52], par: 5 }, { walls: "#########......##....#.##.##...###....###......##.#.#..#########", pieces: [25, 44], goals: [30, 46], par: 5 }, { walls: "##########.##..##.#...###......##..#...##.....###.###..#########", pieces: [29, 45], goals: [14, 38], par: 5 }, { walls: "##########.....##..#...##....#.##......##.#....##......#########", pieces: [52, 21], goals: [18, 54], par: 5 }, { walls: "#########.#....##......###....###...#..##......##......#########", pieces: [38, 33], goals: [54, 46], par: 6, original: "coop-c3" }, { walls: "#########.#....###.....##......##....#.###.....###..##.#########", pieces: [21, 36], goals: [51, 50], par: 6 }, { walls: "##########...####.....###.#.#..##....#.##......##...#..#########", pieces: [35, 44], goals: [46, 38], par: 6 }, { walls: "#########.#.#.###.#....##.#....##....#.##...#..##.#...##########", pieces: [11, 27], goals: [38, 45], par: 6 }, { walls: "#########...#..###.....##......##...#..##...#..##..#...#########", pieces: [49, 34], goals: [41, 50], par: 6 }, { walls: "#########.....###..#...##.#....##......##......##.#....#########", pieces: [37, 21], goals: [53, 49], par: 6 }, { walls: "##########.....##..##.###.....###.....###....#.##....#.#########", pieces: [26, 36], goals: [52, 18], par: 6 }, { walls: "#########..#...###..##.##......##...#..###.....##.##...#########", pieces: [34, 27], goals: [18, 35], par: 6 }, { walls: "#########...#..##.#.#..##.#....##......##..#...###....##########", pieces: [22, 41], goals: [52, 33], par: 6 }, { walls: "##########.....##......##.#....##...#..##......##.....##########", pieces: [33, 45], goals: [12, 53], par: 6 }, { walls: "#########.....###....#.###.....##....####.#..####....#.#########", pieces: [50, 26], goals: [52, 17], par: 6 }, { walls: "##########.....##......##......#####.#.##......##.#...##########", pieces: [36, 19], goals: [46, 22], par: 6 }, { walls: "#########...#..##....#.##...#..##......##......##....#.#########", pieces: [27, 18], goals: [36, 52], par: 6 }, { walls: "#########......##.#....##.#.#..##......###.....##......#########", pieces: [53, 29], goals: [46, 49], par: 6 }, { walls: "#########.....###.#....##.#....##.##...##......###.....#########", pieces: [28, 12], goals: [13, 27], par: 6 }, { walls: "#########......##.....###.#.#.###......###..#..##..###.#########", pieces: [54, 46], goals: [45, 9], par: 6 }, { walls: "###########..#####.....##......##.#...###......##..#...#########", pieces: [53, 18], goals: [52, 44], par: 6 }, { walls: "#########......##......##....#.###.....##.#.#..##.##...#########", pieces: [46, 36], goals: [30, 10], par: 6 }, { walls: "#########...#..##......##..#...##....#.##......##..#...#########", pieces: [41, 30], goals: [19, 22], par: 6 }, { walls: "#########....####..##..##...##.##......##....#.##...#.##########", pieces: [10, 38], goals: [27, 41], par: 7 }, { walls: "#########......##.....###.#.#..###.#...###.#...##..#.###########", pieces: [13, 17], goals: [45, 46], par: 7 }, { walls: "#########.##...##..#...##.##...##.....###......##......#########", pieces: [18, 20], goals: [35, 54], par: 7 }, { walls: "#########...#..##......##..#.#.##......##...#..###.....#########", pieces: [45, 21], goals: [11, 13], par: 7 }, { walls: "#########......##....#.###.#...###...####.....####...#.#########", pieces: [9, 19], goals: [28, 22], par: 7 }, { walls: "#########.....###......##..#...##.##...##......##..#...#########", pieces: [54, 21], goals: [41, 49], par: 7 }, { walls: "##########.....##..#...##.#....##...##.##..#...#####..##########", pieces: [29, 22], goals: [41, 52], par: 7 }, { walls: "#########......##......####..#.##......##......##..##..#########", pieces: [13, 17], goals: [14, 30], par: 7 }, { walls: "##########...#.##......##.#....##...#..##......##.#....#########", pieces: [33, 19], goals: [12, 27], par: 7 }, { walls: "#########.#....##......##.###..##....#.##....#.##.##.###########", pieces: [38, 21], goals: [20, 29], par: 7 }, { walls: "#########.#...###.....###..#...##.....###......##......#########", pieces: [49, 42], goals: [13, 9], par: 7 }, { walls: "#########..#..###......##...#..##......##.....###...#..#########", pieces: [12, 51], goals: [33, 21], par: 7 }, { walls: "###########.#..##.##..###......##......###.....##.###..#########", pieces: [36, 35], goals: [17, 53], par: 7 }, { walls: "#########.#....##.....###......##......##.....####..##.#########", pieces: [45, 18], goals: [38, 17], par: 7 }, { walls: "##########.#.#.##.#....####....##....#.##.#....##...#..#########", pieces: [12, 41], goals: [30, 44], par: 7 }, { walls: "#########..#...##.#.#..##......##......##......##...##.#########", pieces: [37, 50], goals: [38, 54], par: 7 }, { walls: "#########..#...###....###.....###..#...##......###...#.#########", pieces: [14, 21], goals: [45, 52], par: 7 }, { walls: "#########.....###......##...#..###..##.###...####......#########", pieces: [20, 18], goals: [10, 13], par: 7 }, { walls: "##########.....###.....##.#...#####....##....#.###.....#########", pieces: [36, 35], goals: [41, 14], par: 7 }, { walls: "#########...#..##......###.#...##......##..#...##..##..#########", pieces: [50, 13], goals: [22, 53], par: 7 }, { walls: "#########...#.###.....####.....##...#..###....#####....#########", pieces: [9, 45], goals: [10, 11], par: 7 }, { walls: "#########.#..#.##.....###..#...##..#...##......##.....##########", pieces: [19, 43], goals: [50, 41], par: 7 }, { walls: "##########.....##...#..##....#.##..#...##.....#####....#########", pieces: [30, 27], goals: [25, 38], par: 7 }, { walls: "#########.#....##......##....####..##.###......##......#########", pieces: [28, 21], goals: [46, 14], par: 7 }, { walls: "##########.....###.#..###......##.##...##.....###.#..#.#########", pieces: [44, 13], goals: [38, 10], par: 7 }, { walls: "#########......##......##.#..#.##.....###......##.....##########", pieces: [46, 50], goals: [37, 33], par: 7 }, { walls: "#########...#..##......##......##......##..#.#.##....#.#########", pieces: [36, 49], goals: [35, 20], par: 7 }, { walls: "#########......###.....##....####......##......###..#..#########", pieces: [42, 35], goals: [18, 53], par: 7 }, { walls: "##########....###.#...#####....##......###.....##......#########", pieces: [21, 11], goals: [13, 42], par: 7 }, { walls: "#########....#.##......##.....###..#...##...#..######..#########", pieces: [45, 42], goals: [12, 41], par: 7 }, { walls: "#########...#..##..#..###..##..###.....##...#..##....#.#########", pieces: [13, 29], goals: [30, 46], par: 7 }, { walls: "#########..#...##.#...###.....####...#.##...#..##.##.#.#########", pieces: [20, 29], goals: [36, 21], par: 7 }, { walls: "##########.##..##...#.####..#..##......##.....###.#...##########", pieces: [34, 43], goals: [53, 33], par: 7 }, { walls: "##########.....##......###.....##......##.#....##...#..#########", pieces: [11, 51], goals: [38, 17], par: 7 }, { walls: "#########......####...###......##....#####.....###.#...#########", pieces: [29, 13], goals: [46, 14], par: 7 }, { walls: "#########......##....#.##......##..###.##.....###......#########", pieces: [30, 43], goals: [38, 34], par: 7 }, { walls: "#########......##......##..#...##......####....##.#.#..#########", pieces: [26, 44], goals: [54, 17], par: 7 }, { walls: "#########......##......##..##..##....#.##.#....##.#....#########", pieces: [35, 51], goals: [54, 45], par: 7 }, { walls: "#########......##......##.#....##.....###......##...#.##########", pieces: [17, 25], goals: [11, 49], par: 7 }, { walls: "#########.....###......###.....##.#..#.###.#...###...#.#########", pieces: [11, 12], goals: [46, 50], par: 7 }, { walls: "#########...#.####...#.###.....##...#..##.#..#.##..#...#########", pieces: [20, 33], goals: [11, 9], par: 7 }, { walls: "#########....#.##.#....##.##.####..#...##......##....#.#########", pieces: [42, 36], goals: [19, 12], par: 7 }, { walls: "#########......##......##......##...#..##...#..##.##.#.#########", pieces: [26, 10], goals: [9, 30], par: 8, original: "coop-c2" }, { walls: "#########.....####.....##......##....#.##....#.##...#..#########", pieces: [20, 27], goals: [9, 41], par: 8 }, { walls: "#########......##.##...##.##...##......##.#..#####...#.#########", pieces: [44, 43], goals: [38, 30], par: 8 }, { walls: "#########.....###...#.###......###.....##......##...#..#########", pieces: [46, 50], goals: [30, 38], par: 8 }, { walls: "##########..##.###.....##...#..####....###..#..##.#....#########", pieces: [45, 30], goals: [52, 18], par: 8 }, { walls: "##########..#..##....#.##......##......##...#.###.....##########", pieces: [19, 13], goals: [33, 10], par: 8 }, { walls: "#########......###...#.##......##..#...##..##..##.#....#########", pieces: [22, 14], goals: [54, 51], par: 8 }, { walls: "#########.....###......##.....#####....##.#..#.##......#########", pieces: [46, 22], goals: [54, 37], par: 8 }, { walls: "#########...#..###....###......###...#.##.##..###.#..#.#########", pieces: [52, 45], goals: [30, 34], par: 8 }, { walls: "#########....#.##.#....##......###.#.#.##......##...#..#########", pieces: [9, 21], goals: [50, 14], par: 8 }, { walls: "#########.....###....#####.#.#.##....#.##......##.#....#########", pieces: [10, 49], goals: [36, 33], par: 8 }, { walls: "#########....#.##.#....##....#.##......##.#....##.#.#.##########", pieces: [28, 22], goals: [12, 38], par: 8 }, { walls: "#########.....###......##......##..#...##.....###.#....#########", pieces: [20, 9], goals: [52, 38], par: 8 }, { walls: "#########....#.##....####.....###..#.#.##.....###.....##########", pieces: [45, 52], goals: [43, 49], par: 8 }, { walls: "#########......###.....##..#...##......##......##...#.##########", pieces: [29, 49], goals: [46, 14], par: 8 }, { walls: "#########...#..##.##...##......###.....###..#..##......#########", pieces: [11, 46], goals: [30, 34], par: 8 }, { walls: "#########.....####.....##..#...###.#..###..#...##......#########", pieces: [44, 34], goals: [49, 18], par: 8 }, { walls: "#########......##..#.#.##.##...##.....###.#....###.....#########", pieces: [34, 53], goals: [46, 28], par: 8 }, { walls: "#########.#...###....#.##..#...##....#.###.#...##..#...#########", pieces: [46, 19], goals: [44, 22], par: 8 }, { walls: "#########...#..##......##...#..##...#..##......##..#...#########", pieces: [43, 13], goals: [52, 9], par: 8 }, { walls: "#########......##......##.#....##..#.#.###...#.##......#########", pieces: [43, 17], goals: [9, 18], par: 8 }, { walls: "#########.....###......###.....##.....###...#..##.#....#########", pieces: [33, 41], goals: [46, 17], par: 8 }, { walls: "#########...#..###.....##.....###.#....###..#####..#.#.#########", pieces: [38, 21], goals: [9, 33], par: 8 }, { walls: "###########.#..##......###..#..##......##......##.#.#..#########", pieces: [18, 35], goals: [49, 42], par: 8 }, { walls: "#########......##......##..#..###.###..##...#..##.....##########", pieces: [22, 12], goals: [53, 52], par: 8 }, { walls: "##########....###....#.#####...##......##......#####..##########", pieces: [10, 13], goals: [11, 20], par: 8 }, { walls: "#########.#....##...#..##..##..##....#.##......###...#.#########", pieces: [54, 42], goals: [17, 19], par: 8 }, { walls: "#########......##......###.....##..##.###......####...##########", pieces: [10, 20], goals: [42, 33], par: 8 }, { walls: "#########......##..#...###.....##.....###..#...##....#.#########", pieces: [29, 20], goals: [30, 46], par: 8 }, { walls: "#########.....####..##.##..#...###.....##.#....##.....##########", pieces: [38, 25], goals: [30, 46], par: 8 }, { walls: "##########..#..###.....##.##...##......###.#...##......#########", pieces: [20, 33], goals: [22, 53], par: 8 }, { walls: "#########......##.#....##......##......###.....###..#..#########", pieces: [33, 11], goals: [9, 13], par: 8 }, { walls: "#########......####....##.....###..#...##......##..#...#########", pieces: [44, 22], goals: [9, 54], par: 8 }, { walls: "#########.#...###....#.##......##....####..#..###.###..#########", pieces: [13, 36], goals: [9, 33], par: 8 }, { walls: "#########...##.##...##.##......###.....##......##..#...#########", pieces: [50, 38], goals: [11, 25], par: 8 }, { walls: "#########...#####....#.##.....###....#.###.....##...#..#########", pieces: [27, 43], goals: [51, 45], par: 8 }, { walls: "#########......##......##..#...##....####....####..#.#.#########", pieces: [29, 21], goals: [52, 19], par: 8 }, { walls: "#########..#...##.....###....#####...#.##.....###..#...#########", pieces: [44, 43], goals: [41, 28], par: 8 }, { walls: "##########.....##.....###......##...#..##......##..#...#########", pieces: [54, 49], goals: [17, 11], par: 8 }, { walls: "#########....#####.....##......####....##......##..#...#########", pieces: [50, 21], goals: [25, 26], par: 8 }, { walls: "#########......##.#..#.###.....##......##......##.##...#########", pieces: [41, 10], goals: [33, 34], par: 8 }, { walls: "#########..#...##.#..#.##..##..###..#..##....#.##..#...#########", pieces: [49, 52], goals: [9, 50], par: 8 }, { walls: "#########...#..##......###.##..##..#...##......##..#..##########", pieces: [52, 36], goals: [14, 34], par: 8 }, { walls: "##########.....##..#...##......###.....##......##..#..##########", pieces: [44, 43], goals: [22, 10], par: 8 }, { walls: "#########...#..##......##...#..##......###.....###.....#########", pieces: [52, 25], goals: [14, 21], par: 9 }, { walls: "###########....##...#..##.....###.#....##.##...##....#.#########", pieces: [17, 22], goals: [54, 37], par: 9 }, { walls: "#########.#....##..#...##.....####....###.#.#####.#....#########", pieces: [21, 20], goals: [17, 51], par: 9 }, { walls: "#########......##......##....####......##...#..##.#.#..#########", pieces: [21, 37], goals: [11, 38], par: 9 }, { walls: "#########.##...###....###.#....##......##..#...##....#.#########", pieces: [33, 41], goals: [18, 49], par: 9 }, { walls: "##########..#####......##..#...###.#...##.#.#..##.#....#########", pieces: [34, 54], goals: [10, 18], par: 9 }, { walls: "#########......##......##..#...##......##...#.####.....#########", pieces: [13, 52], goals: [22, 54], par: 9 }, { walls: "#########...#..##...#.###......##..#...##....#.##...#..#########", pieces: [13, 36], goals: [50, 49], par: 9 }, { walls: "#########...#..##......##......##..#...##..#...##..#.#.#########", pieces: [27, 36], goals: [13, 45], par: 9 }, { walls: "##########..#..##......##....####......##......##.#..#.#########", pieces: [41, 43], goals: [52, 20], par: 9 }, { walls: "#########...#..##......##.###..##....####....#.##..#...#########", pieces: [42, 41], goals: [36, 53], par: 9 }, { walls: "#########..#.####....####..#.#.##.....###......##....###########", pieces: [34, 42], goals: [52, 37], par: 9 }, { walls: "#########.#....##.....###......##.#....##.....###......#########", pieces: [33, 42], goals: [14, 50], par: 9 }, { walls: "#########......####....##.#....##..##..##......##..#...#########", pieces: [22, 27], goals: [9, 25], par: 9 }, { walls: "#########...#..##......###.....##......#####...###....##########", pieces: [29, 45], goals: [38, 11], par: 9 }, { walls: "#########....#.##..#..###..#...##.#....##..#...##...#..#########", pieces: [9, 42], goals: [28, 41], par: 9 }, { walls: "############..###..#...##......###.....##......##......#########", pieces: [30, 25], goals: [54, 44], par: 9 }, { walls: "#########...#..##..#...#####...##......##..##..###.#...#########", pieces: [41, 37], goals: [13, 42], par: 9 }, { walls: "#########..#...##......##.##.#.##......##......##....#.#########", pieces: [21, 28], goals: [33, 52], par: 9 }, { walls: "#########.....###...#..####....##.....###......##......#########", pieces: [43, 12], goals: [52, 49], par: 9 }, { walls: "#########....#.###.....#####.#.##......##...#..##......#########", pieces: [11, 37], goals: [34, 35], par: 9 }, { walls: "#########.#....##....####..#...##.....###.#....###...###########", pieces: [52, 20], goals: [29, 14], par: 9 }, { walls: "#########.#.#..##..#..###......###.....##......##....#.#########", pieces: [17, 52], goals: [46, 13], par: 9 }, { walls: "#########.....####.....####.#.###.....###...#..##...##.#########", pieces: [29, 12], goals: [9, 37], par: 9 }, { walls: "#########.#..#.##.##...##......##......##......##..#...#########", pieces: [26, 45], goals: [54, 30], par: 9 }, { walls: "#########......##..#...###.....##......##..#...##....#.#########", pieces: [12, 27], goals: [9, 51], par: 9 }, { walls: "#########......####....##..#...##.#....###...####...#..#########", pieces: [10, 38], goals: [51, 22], par: 9 }, { walls: "#########..######......##.....###.....####.....##.#....#########", pieces: [22, 29], goals: [46, 51], par: 9 }, { walls: "#########.#....##......##.#..#####.#...###.....####..#.#########", pieces: [27, 52], goals: [51, 13], par: 9 }, { walls: "#########...#..##..##..##......###.....###.....##..#...#########", pieces: [42, 36], goals: [30, 17], par: 9 }, { walls: "#########.....###......##.....###......##.#....###...###########", pieces: [33, 46], goals: [43, 37], par: 9 }, { walls: "#########......##......##......##.#....##..##..##..#..##########", pieces: [10, 29], goals: [36, 11], par: 9 }, { walls: "#########.#...###...#..##....#.##......##...#.#####....#########", pieces: [11, 33], goals: [12, 13], par: 9 }, { walls: "#########......##...#..##.....####.....##.....###......#########", pieces: [54, 38], goals: [9, 34], par: 9 }, { walls: "#########......###..##.##..#...##......####.#..##......#########", pieces: [53, 46], goals: [38, 33], par: 9 }, { walls: "#########.#....##.#....##...##.##.#....##..#...##..#...#########", pieces: [44, 20], goals: [11, 37], par: 9 }, { walls: "#########...#.###......##.##...##......##...#..##......#########", pieces: [42, 45], goals: [54, 36], par: 10 }, { walls: "#########..#.#.##......##.....###......##.#....##.....##########", pieces: [19, 43], goals: [41, 17], par: 10 }, { walls: "##########.....##..#...##..#...##.#..#.##......##......#########", pieces: [26, 12], goals: [29, 25], par: 10 }, { walls: "#########......##....#.##.#.#..##...##.##.....###.#....#########", pieces: [38, 41], goals: [25, 20], par: 10 }, { walls: "#########...#####......##.#....##......##..#.####......#########", pieces: [33, 17], goals: [20, 22], par: 10 }, { walls: "#########.....###......##......####....##.#..#.###.#...#########", pieces: [36, 35], goals: [20, 25], par: 10 }, { walls: "#########.#....##...#..##...#.###......##..#.#.###...#.#########", pieces: [25, 36], goals: [21, 11], par: 10 }, { walls: "#########...#..##......####...###......##..##..##..##..#########", pieces: [37, 22], goals: [53, 38], par: 10 }, { walls: "#########.#....##...#.###...#..##......##..#.#####.....#########", pieces: [36, 19], goals: [13, 52], par: 10 }, { walls: "#########..#...###.....##......##..#..###.....###.#.#..#########", pieces: [18, 25], goals: [13, 9], par: 10 }, { walls: "#########......##....#.###....###..##..##..#...###.....#########", pieces: [19, 10], goals: [53, 29], par: 10 }, { walls: "#########....####.....###.#....##......###..#..##.###.##########", pieces: [35, 36], goals: [53, 42], par: 10 }, { walls: "#########...#..###..#..##..##..##...##.##......##......#########", pieces: [10, 14], goals: [13, 26], par: 10 }, { walls: "#########......##....####...#.###.#...####.....##.#...##########", pieces: [44, 10], goals: [20, 33], par: 10 }, { walls: "###########..#.##.....####.....##..#.####.....###.....##########", pieces: [51, 52], goals: [18, 43], par: 10 }, { walls: "#########......##......##.....###....#.##......###..##.#########", pieces: [33, 14], goals: [43, 12], par: 10 }, { walls: "#########.#....##.....###.....###......##......##.#.#..#########", pieces: [20, 26], goals: [35, 41], par: 10 }, { walls: "#########..#.#.##...##.##....#.##.#....##.#....##......#########", pieces: [49, 27], goals: [38, 46], par: 10 }, { walls: "#########.....###......##..#...##.##...##......##..#...#########", pieces: [19, 9], goals: [25, 41], par: 10 }, { walls: "#########..#...###.....##...#..##......##...#..##..#...#########", pieces: [50, 36], goals: [41, 18], par: 10 }, { walls: "#########......##....####......##...#..##......##...#..#########", pieces: [44, 41], goals: [12, 54], par: 10 }, { walls: "##########.#.####...#.###......##.....###......##..#...#########", pieces: [27, 26], goals: [25, 30], par: 10 }, { walls: "#########.....###..#.####..##..###.....##.....###.#..#.#########", pieces: [18, 51], goals: [10, 49], par: 10 }, { walls: "##########...#.##......##..#...##..#...##......##......#########", pieces: [12, 18], goals: [41, 36], par: 10 }, { walls: "#########..###.##......###..#..##..#...##......##......#########", pieces: [10, 30], goals: [29, 9], par: 10 }, { walls: "#########.##..###.#....##....#.##..#...##..#...##......#########", pieces: [52, 50], goals: [38, 21], par: 10 }, { walls: "##########.....##..#.#.##...#..##...##.##.#.#..###....##########", pieces: [14, 11], goals: [10, 25], par: 10 }, { walls: "#########..###.##.#....##..#...##......##...#.###..#.#.#########", pieces: [35, 20], goals: [45, 26], par: 10 }, { walls: "############...##.....###.#.#..##......###.....###.....#########", pieces: [43, 34], goals: [13, 51], par: 11 }, { walls: "#########..#...##......##....#.##.#...###..#...#######.#########", pieces: [20, 17], goals: [37, 9], par: 11 }, { walls: "#########....#.##..#.#.##.#....###.....###.....##......#########", pieces: [25, 35], goals: [46, 54], par: 11 }, { walls: "#########......##.....###.#.#..##.#.#..##......#####...#########", pieces: [46, 14], goals: [41, 38], par: 11 }, { walls: "#########.###.###.#....##......##......###.....###..#..#########", pieces: [51, 38], goals: [34, 26], par: 11 }, { walls: "#########.....###.##...##......##.#....###.#.#.##.#..#.#########", pieces: [20, 21], goals: [35, 11], par: 11 }, { walls: "#########......##...#..###...####..#...##.#..#.##.#...##########", pieces: [17, 52], goals: [49, 10], par: 11 }, { walls: "#########..#..###......##.#....##...#..###..#..#####..##########", pieces: [9, 45], goals: [46, 21], par: 11 }, { walls: "##########...#.##......##.#.#..##.#.##.##...#..##.....##########", pieces: [20, 35], goals: [10, 19], par: 11 }, { walls: "##########....###...#..###..#..###.....##..#...##...#..#########", pieces: [46, 45], goals: [19, 10], par: 11 }, { walls: "#########.#...###......###.###.##....#.###.....####....#########", pieces: [30, 17], goals: [13, 22], par: 11 }, { walls: "#########...#..###...#.###.....##...#.###..##.###.#....#########", pieces: [49, 18], goals: [9, 34], par: 11 }, { walls: "###########....##...#..##......##.....###...##.##..#.#.#########", pieces: [34, 33], goals: [50, 26], par: 11 }, { walls: "#########......##.#..####......###.#.#.###.....##......#########", pieces: [53, 38], goals: [42, 50], par: 11 }, { walls: "#########...#.###.....###....#.##.####.##......##..##..#########", pieces: [42, 41], goals: [49, 19], par: 11 }, { walls: "#########....#.##......###...#.##.....###......###...#.#########", pieces: [50, 18], goals: [22, 51], par: 11 }, { walls: "##########....###.#....##......###...#.##...#..##......#########", pieces: [50, 21], goals: [10, 34], par: 11 }, { walls: "#########..#..###.#....##......##...#..##......###...#.#########", pieces: [35, 44], goals: [22, 29], par: 11 }, { walls: "#########.....###..#...##....#.##......##..#...###.##..#########", pieces: [54, 13], goals: [30, 38], par: 12, original: "coop-c1" }];

// ../src/engine.js
var SIZE = 8;
var DIRS = [
  [0, -1],
  // 위
  [1, 0],
  // 오른쪽
  [0, 1],
  // 아래
  [-1, 0]
  // 왼쪽
];
function slide(walls, positions, pieceIndex, dir) {
  const [dx, dy] = DIRS[dir];
  let cell = positions[pieceIndex];
  let distance = 0;
  for (; ; ) {
    const x = cell % SIZE + dx;
    const y = Math.floor(cell / SIZE) + dy;
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) break;
    const next = y * SIZE + x;
    if (walls[next] === "#") break;
    let blocked = false;
    for (let i = 0; i < positions.length; i++) {
      if (i !== pieceIndex && positions[i] === next) {
        blocked = true;
        break;
      }
    }
    if (blocked) break;
    cell = next;
    distance++;
  }
  return { cell, distance };
}
__name(slide, "slide");
var PASS = -1;
function coopStep(walls, pos, turn, dir) {
  if (dir === PASS) return { pos: pos.slice(), turn: 1 - turn, distance: 0 };
  const { cell, distance } = slide(walls, pos, turn, dir);
  if (distance === 0) return null;
  const next = pos.slice();
  next[turn] = cell;
  return { pos: next, turn: 1 - turn, distance };
}
__name(coopStep, "coopStep");
var coopCleared = /* @__PURE__ */ __name((pos, goals) => pos[0] === goals[0] && pos[1] === goals[1], "coopCleared");

// worker.js
var CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var IDLE_MS = 24 * 60 * 60 * 1e3;
var cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type"
};
function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
}
__name(newCode, "newCode");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname === "/health") return Response.json({ ok: true }, { headers: cors });
    if (url.pathname === "/rooms" && request.method === "POST") {
      const code = newCode();
      let level = 0;
      try {
        level = Math.max(0, Math.min(1e5, parseInt((await request.json()).level, 10) || 0));
      } catch {
      }
      const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
      await stub.init(code, level);
      return Response.json({ code }, { headers: cors });
    }
    const m = url.pathname.match(/^\/rooms\/([A-Z2-9]{6})\/ws$/);
    if (m && request.headers.get("upgrade") === "websocket") {
      const stub = env.ROOMS.get(env.ROOMS.idFromName(m[1]));
      return stub.fetch(request);
    }
    return new Response("not found", { status: 404, headers: cors });
  }
};
var CoopRoom = class extends DurableObject {
  static {
    __name(this, "CoopRoom");
  }
  async init(code, level = 0) {
    if (await this.ctx.storage.get("state")) return;
    await this.ctx.storage.put("state", this.fresh(code, level));
    await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
  }
  fresh(code, level) {
    const l = coop_levels_default[level % coop_levels_default.length];
    return { code, level, pos: l.pieces.slice(), turn: 0, rev: 0, seats: [null, null], cleared: false };
  }
  async fetch(request) {
    const state = await this.ctx.storage.get("state");
    if (!state) return new Response("no room", { status: 404 });
    const token = new URL(request.url).searchParams.get("t") || "";
    if (!/^[a-z0-9]{16,40}$/.test(token)) return new Response("bad token", { status: 400 });
    let seat = state.seats.indexOf(token);
    if (seat < 0) {
      seat = state.seats.indexOf(null);
      if (seat < 0) return new Response("full", { status: 409 });
      state.seats[seat] = token;
      await this.ctx.storage.put("state", state);
    }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [String(seat)]);
    pair[1].serializeAttachment({ seat });
    await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
    this.broadcast(state);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  online() {
    const on = [false, false];
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a) on[a.seat] = true;
    }
    return on;
  }
  broadcast(state, extra = {}) {
    const on = this.online();
    for (const ws of this.ctx.getWebSockets()) {
      const { seat } = ws.deserializeAttachment();
      const msg = {
        t: "state",
        code: state.code,
        level: state.level,
        pos: state.pos,
        turn: state.turn,
        rev: state.rev,
        cleared: state.cleared,
        you: seat,
        joined: state.seats.map(Boolean),
        online: on,
        ...extra
      };
      try {
        ws.send(JSON.stringify(msg));
      } catch {
      }
    }
  }
  async webSocketMessage(ws, raw) {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    const { seat } = ws.deserializeAttachment();
    const state = await this.ctx.storage.get("state");
    if (!state) return;
    const level = coop_levels_default[state.level % coop_levels_default.length];
    if (msg.t === "restart" || msg.t === "next" && state.cleared) {
      const next = this.fresh(state.code, msg.t === "next" ? state.level + 1 : state.level);
      next.seats = state.seats;
      next.rev = state.rev + 1;
      await this.ctx.storage.put("state", next);
      this.broadcast(next, { by: seat, event: msg.t });
      return;
    }
    if (msg.t !== "move" || state.cleared || seat !== state.turn || msg.rev !== state.rev) return;
    const dir = msg.dir === PASS ? PASS : Number(msg.dir);
    if (![0, 1, 2, 3, PASS].includes(dir)) return;
    const r = coopStep(level.walls, state.pos, state.turn, dir);
    if (!r) return;
    state.pos = r.pos;
    state.turn = r.turn;
    state.rev++;
    state.cleared = coopCleared(r.pos, level.goals);
    await this.ctx.storage.put("state", state);
    this.broadcast(state, { by: seat, event: dir === PASS ? "pass" : "move", dir, distance: r.distance });
  }
  async webSocketClose() {
    const state = await this.ctx.storage.get("state");
    if (state) this.broadcast(state);
  }
  async alarm() {
    await this.ctx.storage.deleteAll();
  }
};

// ../../../wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-cW5mKV/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-cW5mKV/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  CoopRoom,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
