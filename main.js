"use strict";
/* Light touches of animation, written in TypeScript and compiled to main.js */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");
/* Typing effect for the role line */
function initTyping() {
    const el = document.getElementById("typed");
    if (!el)
        return;
    const roles = ["C++ developer", "Python programmer", "web builder", "problem solver"];
    if (reduceMotion) {
        el.textContent = roles[0];
        return;
    }
    let role = 0;
    let chars = 0;
    let deleting = false;
    const tick = () => {
        const word = roles[role];
        chars += deleting ? -1 : 1;
        el.textContent = word.slice(0, chars);
        let delay = deleting ? 45 : 85;
        if (!deleting && chars === word.length) {
            deleting = true;
            delay = 1500;
        }
        else if (deleting && chars === 0) {
            deleting = false;
            role = (role + 1) % roles.length;
            delay = 350;
        }
        window.setTimeout(tick, delay);
    };
    tick();
}
/* Quote: words fade in one after another when it scrolls into view */
function initQuote() {
    const fig = document.getElementById("quote-fig");
    const p = document.querySelector("#quote-fig blockquote p");
    if (!fig || !p || !p.textContent)
        return;
    const words = p.textContent.trim().split(/\s+/);
    p.textContent = "";
    words.forEach((word, i) => {
        const span = document.createElement("span");
        span.className = "w";
        span.style.transitionDelay = `${i * 70}ms`;
        span.textContent = word + (i < words.length - 1 ? " " : "");
        p.appendChild(span);
    });
    const io = new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) {
            fig.classList.add("in");
            obs.disconnect();
        }
    }, { threshold: 0.4 });
    io.observe(fig);
}
/* Skill rows ease in as you scroll */
function initReveal() {
    const rows = document.querySelectorAll(".skills li");
    const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add("in");
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.2 });
    rows.forEach((row) => { row.classList.add("reveal"); io.observe(row); });
}
initTyping();
initQuote();
initReveal();
const F = (a, m, n, o) => ({ a, m, n, bar: o && o.bar, cols: o && o.cols });
/* Binary-search window: L / M / R tags, everything outside the window dimmed */
function win(a, lo, hi, mid, n, bar) {
    const m = {};
    for (let i = 0; i < a.length; i++) {
        m[i] = (i < lo || i > hi) ? ["d"] : [i === mid ? "a" : "", (i === lo ? "L" : "") + (i === mid ? "M" : "") + (i === hi ? "R" : "")];
    }
    return F(a, m, n, { bar });
}
/* Final frame: one answer cell lit, the rest dimmed */
function done(a, at, tag, n, bar) {
    const m = {};
    for (let i = 0; i < a.length; i++)
        m[i] = i === at ? ["h", tag] : ["d"];
    return F(a, m, n, { bar });
}
const PROBLEMS = [
    { id: 1606, slug: "find-servers-that-handled-most-number-of-requests", t: "Find Servers That Handled Most Number of Requests",
        tag: "Simulation · heaps", cx: "O(n log k) time · O(k) space",
        gen: () => {
            const k = 3, arr = [1, 2, 3, 4, 5], load = [5, 2, 3, 3, 3];
            const free = [0, 0, 0], cnt = [0, 0, 0], f = [];
            const tags = (now) => {
                const m = {};
                free.forEach((t, s) => { m[s] = ["", t > now ? `until ${t}` : "free"]; });
                return m;
            };
            f.push(F(cnt.slice(), tags(0), "3 servers. Request i tries server i mod 3, then the next free one.", { cols: 3 }));
            arr.forEach((now, i) => {
                let pick = -1;
                for (let j = 0; j < k; j++) {
                    const s = (i + j) % k;
                    if (free[s] <= now) {
                        pick = s;
                        break;
                    }
                }
                if (pick >= 0) {
                    free[pick] = now + load[i];
                    cnt[pick]++;
                }
                const m = tags(now);
                if (pick >= 0)
                    m[pick] = ["h", `until ${free[pick]}`];
                else
                    for (let s = 0; s < k; s++)
                        m[s] = ["x", m[s][1]];
                const first = `Request ${i + 1} at t=${now} (takes ${load[i]}): `;
                f.push(F(cnt.slice(), m, first + (pick < 0 ? "every server is busy, so it is dropped."
                    : pick === i % k ? `server ${pick} is free.` : `server ${i % k} is busy, so it moves on to server ${pick}.`), { cols: 3 }));
            });
            const top = Math.max(...cnt), m = {};
            cnt.forEach((c, s) => { m[s] = c === top ? ["g", "busiest"] : ["d"]; });
            f.push(F(cnt.slice(), m, `Busiest server: ${cnt.map((c, s) => c === top ? s : -1).filter((s) => s >= 0).join(", ")} with ${top} requests.`, { cols: 3 }));
            return f;
        } },
    { id: 540, slug: "single-element-in-a-sorted-array", t: "Single Element in a Sorted Array",
        tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [1, 1, 2, 3, 3, 4, 4, 8, 8], f = [];
            let lo = 0, hi = a.length - 1;
            while (lo < hi) {
                let mid = (lo + hi) >> 1;
                if (mid % 2 === 1)
                    mid--;
                const same = a[mid] === a[mid + 1];
                f.push(win(a, lo, hi, mid, same ? `Pair at ${mid} matches, so the single is further right.` : `Pair at ${mid} is broken, so the single is here or left.`));
                if (same)
                    lo = mid + 2;
                else
                    hi = mid;
            }
            f.push(done(a, lo, "single", `The single element is ${a[lo]}.`));
            return f;
        } },
    { id: 852, slug: "peak-index-in-a-mountain-array", t: "Peak Index in a Mountain Array",
        tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [0, 2, 5, 9, 12, 10, 6, 3, 1], f = [];
            let lo = 0, hi = a.length - 1;
            while (lo < hi) {
                const mid = (lo + hi) >> 1, up = a[mid] < a[mid + 1];
                f.push(win(a, lo, hi, mid, up ? `${a[mid]} < ${a[mid + 1]}: still climbing, search right.` : `${a[mid]} > ${a[mid + 1]}: going down, the peak is here or left.`, true));
                if (up)
                    lo = mid + 1;
                else
                    hi = mid;
            }
            f.push(done(a, lo, "peak", `The peak is at index ${lo} (height ${a[lo]}).`, true));
            return f;
        } },
    { id: 1267, slug: "count-servers-that-communicate", t: "Count Servers That Communicate",
        tag: "Matrix · counting", cx: "O(m·n) time · O(m+n) space",
        gen: () => {
            const g = [[1, 0, 0, 1], [0, 0, 0, 0], [1, 1, 0, 0], [0, 0, 1, 0]], C = 4, f = [];
            const row = [0, 0, 0, 0], col = [0, 0, 0, 0], st = {}, cells = [];
            g.forEach((r, i) => r.forEach((v, j) => { row[i] += v; col[j] += v; cells.push(v ? "●" : "·"); if (!v)
                st[i * C + j] = ["d"]; }));
            f.push(F(cells, { ...st }, "Count the servers in every row and every column first.", { cols: C }));
            let ok = 0;
            g.forEach((r, i) => r.forEach((v, j) => {
                if (!v)
                    return;
                const talks = row[i] > 1 || col[j] > 1, k = i * C + j;
                st[k] = ["a"];
                f.push(F(cells, { ...st }, `Server (${i},${j}): row has ${row[i]}, column has ${col[j]}. ${talks ? "It can talk to another." : "It is alone."}`, { cols: C }));
                st[k] = talks ? ["g", "✓"] : ["x", "alone"];
                if (talks)
                    ok++;
            }));
            f.push(F(cells, { ...st }, `${ok} servers can communicate.`, { cols: C }));
            return f;
        } },
    { id: 33, slug: "search-in-rotated-sorted-array", t: "Search in Rotated Sorted Array",
        tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [4, 5, 6, 7, 0, 1, 2], t = 0, f = [];
            let lo = 0, hi = a.length - 1;
            while (lo <= hi) {
                const mid = (lo + hi) >> 1;
                if (a[mid] === t) {
                    f.push(done(a, mid, "found", `Found ${t} at index ${mid}.`));
                    return f;
                }
                const leftSorted = a[lo] <= a[mid];
                const inside = leftSorted ? (a[lo] <= t && t < a[mid]) : (a[mid] < t && t <= a[hi]);
                f.push(win(a, lo, hi, mid, `Looking for ${t}: the ${leftSorted ? "left" : "right"} half is sorted and ${inside ? "contains" : "does not contain"} it.`));
                if (leftSorted === inside)
                    hi = mid - 1;
                else
                    lo = mid + 1;
            }
            f.push(F(a, {}, `${t} is not in the array.`));
            return f;
        } },
    { id: 238, slug: "product-of-array-except-self", t: "Product of Array Except Self",
        tag: "Prefix · suffix", cx: "O(n) time · O(1) extra space",
        gen: () => {
            const a = [1, 2, 3, 4], n = a.length, out = [1, 1, 1, 1], f = [];
            f.push(F(out.slice(), {}, "nums = [1, 2, 3, 4]. The output starts as all 1s."));
            let p = 1;
            for (let i = 0; i < n; i++) {
                out[i] = p;
                const m = {};
                for (let j = 0; j < i; j++)
                    m[j] = ["g"];
                m[i] = ["a", `×${p}`];
                f.push(F(out.slice(), m, `Left pass: out[${i}] = product of everything left of it = ${p}.`));
                p *= a[i];
            }
            let s = 1;
            for (let i = n - 1; i >= 0; i--) {
                out[i] *= s;
                const m = {};
                for (let j = i + 1; j < n; j++)
                    m[j] = ["h"];
                m[i] = ["a", `×${s}`];
                f.push(F(out.slice(), m, `Right pass: multiply out[${i}] by the product to its right = ${s}.`));
                s *= a[i];
            }
            const m = {};
            out.forEach((_, i) => { m[i] = ["h"]; });
            f.push(F(out.slice(), m, `Answer: [${out.join(", ")}], with no division.`));
            return f;
        } },
    { id: 50, slug: "powx-n", t: "Pow(x, n)",
        tag: "Binary exponentiation", cx: "O(log n) time · O(1) space",
        gen: () => {
            let base = 2, e = 10, res = 1;
            const x = base, n = e, f = [], tg = [["", "base"], ["", "n"], ["", "result"]];
            const show = (r, note, hot) => F([base, e, res], { 0: [r[0], tg[0][1]], 1: [r[1], tg[1][1]], 2: [hot ? "h" : r[2], tg[2][1]] }, note, { cols: 3 });
            f.push(show(["", "", ""], `Compute ${x}^${n} by halving the exponent each step.`, false));
            while (e > 0) {
                const odd = (e & 1) === 1, bits = e.toString(2);
                if (odd)
                    res *= base;
                base *= base;
                e >>= 1;
                f.push(show(["a", "a", ""], `Lowest bit of ${bits} is ${odd ? "1: multiply the result by the base" : "0: skip"}. Then square the base and halve n.`, odd));
            }
            f.push(show(["d", "d", "g"], `${x}^${n} = ${res}, in ${Math.floor(Math.log2(n)) + 1} steps instead of ${n}.`, false));
            return f;
        } },
    { id: 121, slug: "best-time-to-buy-and-sell-stock", t: "Best Time to Buy and Sell Stock",
        tag: "One pass", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [7, 1, 5, 3, 6, 4], f = [];
            let min = a[0], mi = 0, best = 0, bi = 0, bj = 0;
            f.push(F(a, { 0: ["g", "min"] }, "Walk the prices once, tracking the lowest price seen so far.", { bar: true }));
            for (let i = 1; i < a.length; i++) {
                if (a[i] < min) {
                    min = a[i];
                    mi = i;
                }
                else if (a[i] - min > best) {
                    best = a[i] - min;
                    bi = mi;
                    bj = i;
                }
                const m = {};
                m[i] = ["a", "today"];
                m[mi] = ["g", "min"];
                if (best > 0) {
                    m[bi] = ["g", "buy"];
                    m[bj] = ["h", "sell"];
                }
                f.push(F(a, m, `Price ${a[i]}: lowest so far ${min}, best profit ${best}.`, { bar: true }));
            }
            f.push(F(a, { [bi]: ["g", "buy"], [bj]: ["h", "sell"] }, `Buy at ${a[bi]}, sell at ${a[bj]}: profit ${best}.`, { bar: true }));
            return f;
        } },
    { id: 169, slug: "majority-element", t: "Majority Element",
        tag: "Boyer–Moore voting", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [2, 2, 1, 1, 1, 2, 2], f = [];
            let c = 0, n = 0;
            f.push(F(a, {}, "Each element votes for or against the current candidate."));
            a.forEach((v, i) => {
                if (n === 0)
                    c = v;
                n += v === c ? 1 : -1;
                f.push(F(a, { [i]: ["a", `n=${n}`] }, `Vote ${v}: candidate ${c}, count ${n}.`));
            });
            const m = {};
            a.forEach((v, i) => { m[i] = v === c ? ["h"] : ["d"]; });
            f.push(F(a, m, `${c} survives and appears more than n/2 times.`));
            return f;
        } },
    { id: 53, slug: "maximum-subarray", t: "Maximum Subarray",
        tag: "Kadane’s algorithm", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [-2, 1, -3, 4, -1, 2, 1, -5, 4], f = [];
            let cur = 0, s = 0, best = -Infinity, bs = 0, be = 0;
            f.push(F(a, {}, "Keep a running sum. If it goes negative, start over."));
            a.forEach((v, i) => {
                const restart = cur < 0;
                cur = restart ? v : cur + v;
                if (restart)
                    s = i;
                if (cur > best) {
                    best = cur;
                    bs = s;
                    be = i;
                }
                const m = {};
                for (let j = s; j <= i; j++)
                    m[j] = ["a"];
                m[i] = ["a", String(cur)];
                for (let j = bs; j <= be; j++)
                    m[j] = ["h", j === be ? String(best) : ""];
                f.push(F(a, m, `Sum ${cur}${restart ? " (restarted, the old sum was negative)" : ""}. Best so far ${best}.`));
            });
            const m = {};
            a.forEach((_, j) => { m[j] = j >= bs && j <= be ? ["h"] : ["d"]; });
            f.push(F(a, m, `Best subarray: [${a.slice(bs, be + 1).join(", ")}] with sum ${best}.`));
            return f;
        } },
    { id: 136, slug: "single-number", t: "Single Number",
        tag: "Bit manipulation", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [4, 1, 2, 1, 2], f = [];
            let x = 0;
            f.push(F(a, {}, "XOR everything together. Equal pairs cancel out (a ⊕ a = 0)."));
            a.forEach((v, i) => {
                const prev = x;
                x ^= v;
                const m = {};
                for (let j = 0; j < i; j++)
                    m[j] = ["d"];
                m[i] = ["a", `x=${x}`];
                f.push(F(a, m, `${prev} ⊕ ${v} = ${x}`));
            });
            f.push(done(a, a.indexOf(x), "single", `Everything else cancelled. The single number is ${x}.`));
            return f;
        } },
    /* ---- more solved problems ---- */
    { id: 704, slug: "binary-search", t: "Binary Search", tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [-1, 0, 3, 5, 9, 12], target = 9, f = [];
            let lo = 0, hi = a.length - 1;
            while (lo <= hi) {
                const mid = (lo + hi) >> 1, pre = f.length === 0 ? `Looking for ${target}. ` : "";
                if (a[mid] === target) {
                    f.push(win(a, lo, hi, mid, `${pre}${a[mid]} equals the target.`));
                    f.push(done(a, mid, "found", `Target ${target} is at index ${mid}.`));
                    return f;
                }
                f.push(win(a, lo, hi, mid, `${pre}${a[mid]} < ${target}? ${a[mid] < target ? "Yes, search the right half." : "No, search the left half."}`));
                if (a[mid] < target)
                    lo = mid + 1;
                else
                    hi = mid - 1;
            }
            return f;
        } },
    { id: 35, slug: "search-insert-position", t: "Search Insert Position", tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [1, 3, 5, 6, 8, 10], target = 7, f = [];
            let lo = 0, hi = a.length - 1;
            while (lo <= hi) {
                const mid = (lo + hi) >> 1, pre = f.length === 0 ? `Where does ${target} belong? ` : "";
                if (a[mid] === target) {
                    f.push(done(a, mid, "found", `${target} is already at index ${mid}.`));
                    return f;
                }
                f.push(win(a, lo, hi, mid, `${pre}${a[mid]} is ${a[mid] < target ? "too small, go right." : "too big, go left."}`));
                if (a[mid] < target)
                    lo = mid + 1;
                else
                    hi = mid - 1;
            }
            const m = {};
            a.forEach((_, i) => { m[i] = i === lo ? ["h", "insert"] : ["d"]; });
            f.push(F(a, m, `The window is empty. ${target} goes at index ${lo}, just before ${a[lo]}.`));
            return f;
        } },
    { id: 34, slug: "find-first-and-last-position-of-element-in-sorted-array", t: "Find First and Last Position of Element in Sorted Array", tag: "Two binary searches", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [5, 7, 7, 8, 8, 8, 10], t = 8, f = [];
            const bound = (first) => {
                let lo = 0, hi = a.length - 1, res = -1;
                while (lo <= hi) {
                    const mid = (lo + hi) >> 1, hit = a[mid] === t;
                    f.push(win(a, lo, hi, mid, hit ? `${a[mid]} matches. Keep looking ${first ? "left for an earlier" : "right for a later"} one.` : a[mid] < t ? `${a[mid]} < ${t}, go right.` : `${a[mid]} > ${t}, go left.`));
                    if (hit) {
                        res = mid;
                        if (first)
                            hi = mid - 1;
                        else
                            lo = mid + 1;
                    }
                    else if (a[mid] < t)
                        lo = mid + 1;
                    else
                        hi = mid - 1;
                }
                return res;
            };
            f.push(F(a, {}, `Two binary searches for ${t}: the leftmost one, then the rightmost.`));
            const first = bound(true);
            f.push(done(a, first, "first", `Leftmost ${t} is at index ${first}. Now the rightmost.`));
            const last = bound(false), m = {};
            a.forEach((_, i) => { m[i] = i >= first && i <= last ? ["h", i === first ? "first" : i === last ? "last" : ""] : ["d"]; });
            f.push(F(a, m, `Answer: [${first}, ${last}].`));
            return f;
        } },
    { id: 69, slug: "sqrtx", t: "Sqrt(x)", tag: "Binary search on the answer", cx: "O(log x) time · O(1) space",
        gen: () => {
            const x = 38, a = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], f = [];
            let lo = 0, hi = a.length - 1, ans = 0;
            f.push(F(a, {}, `Find the integer part of √${x}. Binary search the answer itself.`));
            while (lo <= hi) {
                const mid = (lo + hi) >> 1, v = a[mid], sq = v * v;
                const fr = win(a, lo, hi, mid, `${v}² = ${sq} ${sq <= x ? `≤ ${x}: it fits, try bigger.` : `> ${x}: too big, go smaller.`}`);
                if (ans > 0 && ans - 1 !== mid)
                    fr.m[ans - 1] = ["g", "best"];
                f.push(fr);
                if (sq <= x) {
                    ans = v;
                    lo = mid + 1;
                }
                else
                    hi = mid - 1;
            }
            f.push(done(a, ans - 1, "√", `The answer is ${ans}, since ${ans}² = ${ans * ans} ≤ ${x} < ${(ans + 1) * (ans + 1)}.`));
            return f;
        } },
    { id: 278, slug: "first-bad-version", t: "First Bad Version", tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [1, 2, 3, 4, 5, 6, 7, 8], bad = 5, f = [];
            let lo = 0, hi = a.length - 1;
            f.push(F(a, {}, "Every version from the first bad one onward is bad. Find it with as few checks as possible."));
            while (lo < hi) {
                const mid = (lo + hi) >> 1, isBad = a[mid] >= bad;
                f.push(win(a, lo, hi, mid, `isBadVersion(${a[mid]}) is ${isBad}. ${isBad ? "The first bad is here or earlier." : "The first bad is later."}`));
                if (isBad)
                    hi = mid;
                else
                    lo = mid + 1;
            }
            f.push(done(a, lo, "first bad", `The first bad version is ${a[lo]}.`));
            return f;
        } },
    { id: 162, slug: "find-peak-element", t: "Find Peak Element", tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [1, 2, 1, 3, 5, 6, 4], f = [];
            let lo = 0, hi = a.length - 1;
            while (lo < hi) {
                const mid = (lo + hi) >> 1, up = a[mid] < a[mid + 1];
                f.push(win(a, lo, hi, mid, `${a[mid]} ${up ? "<" : ">"} ${a[mid + 1]}: ${up ? "still climbing, a peak lies to the right." : "going down, a peak is here or to the left."}`, true));
                if (up)
                    lo = mid + 1;
                else
                    hi = mid;
            }
            f.push(done(a, lo, "peak", `Index ${lo} (value ${a[lo]}) is a peak.`, true));
            return f;
        } },
    { id: 976, slug: "largest-perimeter-triangle", t: "Largest Perimeter Triangle", tag: "Sort · greedy", cx: "O(n log n) time · O(1) space",
        gen: () => {
            const orig = [3, 10, 4, 1, 5], f = [];
            f.push(F(orig, {}, "Pick three sides for the biggest triangle. Sort them, largest first.", { bar: true }));
            const a = orig.slice().sort((p, q) => q - p);
            f.push(F(a, {}, "A triple works when the longest side is shorter than the other two combined.", { bar: true }));
            for (let i = 0; i + 2 < a.length; i++) {
                const ok = a[i] < a[i + 1] + a[i + 2], m = {};
                [i, i + 1, i + 2].forEach((j) => { m[j] = [ok ? "h" : "x"]; });
                m[i] = [ok ? "h" : "x", "longest"];
                f.push(F(a, m, `${a[i]} < ${a[i + 1]} + ${a[i + 2]} = ${a[i + 1] + a[i + 2]}? ${ok ? `Yes. Perimeter ${a[i] + a[i + 1] + a[i + 2]}.` : "No, drop the longest and slide on."}`, { bar: true }));
                if (ok)
                    break;
            }
            return f;
        } },
    { id: 561, slug: "array-partition", t: "Array Partition", tag: "Sort · pairing", cx: "O(n log n) time · O(1) space",
        gen: () => {
            const orig = [6, 2, 6, 5, 1, 2], f = [];
            f.push(F(orig, {}, "Pair the numbers so the sum of each pair's smaller value is as big as possible."));
            const a = orig.slice().sort((p, q) => p - q);
            f.push(F(a, {}, "Sort first. Neighbours make the best pairs, so little value is wasted."));
            let sum = 0;
            for (let i = 0; i < a.length; i += 2) {
                sum += a[i];
                const m = {};
                for (let j = 0; j < i; j++)
                    m[j] = ["d"];
                m[i] = ["g", `min ${a[i]}`];
                m[i + 1] = ["a"];
                f.push(F(a, m, `Pair (${a[i]}, ${a[i + 1]}): keep the smaller, ${a[i]}. Sum so far ${sum}.`));
            }
            const m = {};
            a.forEach((_, j) => { m[j] = j % 2 === 0 ? ["h"] : ["d"]; });
            f.push(F(a, m, `Maximum sum: ${sum}.`));
            return f;
        } },
    { id: 31, slug: "next-permutation", t: "Next Permutation", tag: "Two pointers · in place", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [1, 3, 5, 4, 2], f = [];
            f.push(F(a.slice(), {}, "Find the next larger arrangement. Scan from the right for the first drop."));
            let i = a.length - 2;
            while (i >= 0 && a[i] >= a[i + 1]) {
                f.push(F(a.slice(), { [i]: ["a"], [i + 1]: ["a"] }, `${a[i]} ≥ ${a[i + 1]}: still non-increasing, move left.`));
                i--;
            }
            f.push(F(a.slice(), { [i]: ["h", "pivot"] }, `${a[i]} < ${a[i + 1]}: this is the pivot.`));
            let j = a.length - 1;
            while (a[j] <= a[i])
                j--;
            f.push(F(a.slice(), { [i]: ["h", "pivot"], [j]: ["g", "swap"] }, `The smallest value on the right that beats ${a[i]} is ${a[j]}.`));
            [a[i], a[j]] = [a[j], a[i]];
            f.push(F(a.slice(), { [i]: ["h"], [j]: ["g"] }, `Swap them: [${a.join(", ")}].`));
            const m = {};
            for (let k = i + 1; k < a.length; k++)
                m[k] = ["a"];
            f.push(F(a.slice(), m, "The tail is still in descending order. Reverse it to make it as small as possible."));
            for (let l = i + 1, r = a.length - 1; l < r; l++, r--)
                [a[l], a[r]] = [a[r], a[l]];
            const done2 = {};
            for (let k = i; k < a.length; k++)
                done2[k] = ["h"];
            f.push(F(a.slice(), done2, `Next permutation: [${a.join(", ")}].`));
            return f;
        } },
    { id: 88, slug: "merge-sorted-array", t: "Merge Sorted Array", tag: "Two pointers from the back", cx: "O(m + n) time · O(1) space",
        gen: () => {
            const a = [1, 2, 3, 0, 0, 0], b = [2, 5, 6], f = [];
            let i = 2, j = 2, k = 5;
            f.push(F(a.slice(), {}, "Merge nums2 = [2, 5, 6] into nums1, filling from the back so nothing is overwritten."));
            while (j >= 0) {
                const fromA = i >= 0 && a[i] > b[j], v = fromA ? a[i] : b[j], k0 = k;
                a[k] = v;
                if (fromA)
                    i--;
                else
                    j--;
                k--;
                const m = {};
                for (let q = k + 1; q < a.length; q++)
                    m[q] = ["g"];
                m[k0] = ["h", String(v)];
                f.push(F(a.slice(), m, `Write the larger tail value: ${v} from ${fromA ? "nums1" : "nums2"} goes to index ${k0}. nums2 left: [${b.slice(0, j + 1).join(", ")}].`));
            }
            const m = {};
            a.forEach((_, q) => { m[q] = ["h"]; });
            f.push(F(a.slice(), m, `Merged: [${a.join(", ")}].`));
            return f;
        } },
    { id: 75, slug: "sort-colors", t: "Sort Colors", tag: "Dutch national flag", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [2, 0, 2, 1, 1, 0], f = [];
            let lo = 0, mid = 0, hi = a.length - 1;
            const snap = (n) => {
                const m = {};
                for (let q = 0; q < a.length; q++) {
                    const tg = (q === lo ? "L" : "") + (q === mid ? "M" : "") + (q === hi ? "H" : "");
                    m[q] = q < lo || q > hi ? ["g", tg] : q === mid ? ["a", tg] : ["", tg];
                }
                f.push(F(a.slice(), m, n));
            };
            const swap = (p, q) => { const t = a[p]; a[p] = a[q]; a[q] = t; };
            while (mid <= hi) {
                const v = a[mid];
                if (v === 0) {
                    snap("0 belongs at the front: swap it with L, then move both on.");
                    swap(lo, mid);
                    lo++;
                    mid++;
                }
                else if (v === 1) {
                    snap("1 is already in the middle zone: move M on.");
                    mid++;
                }
                else {
                    snap("2 belongs at the back: swap it with H and shrink the back zone.");
                    swap(mid, hi);
                    hi--;
                }
            }
            const m = {};
            a.forEach((_, q) => { m[q] = ["h"]; });
            f.push(F(a.slice(), m, `Sorted in a single pass: [${a.join(", ")}].`));
            return f;
        } },
    { id: 3105, slug: "longest-strictly-increasing-or-strictly-decreasing-subarray", t: "Longest Strictly Increasing or Strictly Decreasing Subarray", tag: "One pass", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [1, 4, 3, 3, 2, 5, 6, 7], f = [];
            let inc = 1, dec = 1, best = 1, be = 0;
            f.push(F(a, {}, "Track the current rising run and falling run, and remember the longest.", { bar: true }));
            for (let i = 1; i < a.length; i++) {
                const up = a[i] > a[i - 1], down = a[i] < a[i - 1];
                if (up) {
                    inc++;
                    dec = 1;
                }
                else if (down) {
                    dec++;
                    inc = 1;
                }
                else {
                    inc = 1;
                    dec = 1;
                }
                const cur = Math.max(inc, dec);
                if (cur > best) {
                    best = cur;
                    be = i;
                }
                const m = {};
                for (let j = i - cur + 1; j <= i; j++)
                    m[j] = ["a"];
                m[i] = ["a", `${inc >= dec ? "↑" : "↓"}${cur}`];
                for (let j = be - best + 1; j <= be; j++)
                    m[j] = ["h", j === be ? String(best) : ""];
                f.push(F(a, m, `${a[i - 1]} → ${a[i]}: ${up ? "rising" : down ? "falling" : "equal, so both runs reset"}. Run ${cur}, best ${best}.`, { bar: true }));
            }
            const m = {};
            a.forEach((_, j) => { m[j] = j > be - best && j <= be ? ["h"] : ["d"]; });
            f.push(F(a, m, `Longest run: ${best}.`, { bar: true }));
            return f;
        } },
    { id: 3693, slug: "climbing-stairs-ii", t: "Climbing Stairs II", tag: "Dynamic programming", cx: "O(n) time · O(n) space",
        gen: () => {
            const costs = [1, 2, 3, 4], n = 4, dp = [0, 0, 0, 0, 0], f = [];
            const show = (upto) => dp.map((v, k) => (k <= upto ? v : "?"));
            f.push(F(show(0), { 0: ["g", "start"] }, "dp[i] is the cheapest way to reach step i. A jump j → i costs costs[i] + (i − j)²."));
            for (let i = 1; i <= n; i++) {
                let best = Infinity, bj = 0;
                for (let j = Math.max(0, i - 3); j < i; j++) {
                    const c = dp[j] + costs[i - 1] + (i - j) * (i - j);
                    if (c < best) {
                        best = c;
                        bj = j;
                    }
                }
                dp[i] = best;
                const m = {};
                for (let j = Math.max(0, i - 3); j < i; j++)
                    m[j] = ["a"];
                m[bj] = ["g", "from"];
                m[i] = ["h", `dp[${i}]`];
                f.push(F(show(i), m, `Step ${i} (cost ${costs[i - 1]}): best from step ${bj}, ${dp[bj]} + ${costs[i - 1]} + ${(i - bj) * (i - bj)} = ${best}.`));
            }
            f.push(F(show(n), { [n]: ["h", "answer"] }, `Minimum total cost to reach step ${n}: ${dp[n]}.`));
            return f;
        } },
    { id: 3789, slug: "minimum-cost-to-acquire-required-items", t: "Minimum Cost to Acquire Required Items", tag: "Greedy · math", cx: "O(1) time · O(1) space",
        gen: () => {
            const c1 = 5, c2 = 4, cb = 6, n1 = 3, n2 = 2, f = [];
            f.push(F([c1, c2, cb], { 0: ["", "type 1"], 1: ["", "type 2"], 2: ["", "bundle"] }, `Need ${n1} of type 1 and ${n2} of type 2. A bundle gives one of each.`, { cols: 3 }));
            const sep = n1 * c1 + n2 * c2;
            f.push(F([n1 * c1, n2 * c2], { 0: ["a", `${n1} × ${c1}`], 1: ["a", `${n2} × ${c2}`] }, `Plan A, no bundles: ${n1 * c1} + ${n2 * c2} = ${sep}.`, { cols: 2 }));
            const m = Math.min(n1, n2), r1 = (n1 - m) * Math.min(c1, cb), r2 = (n2 - m) * Math.min(c2, cb), mix = m * cb + r1 + r2;
            f.push(F([m * cb, r1, r2], { 0: ["a", `${m} bundles`], 1: ["a", `${n1 - m} × type 1`], 2: ["a", `${n2 - m} × type 2`] }, `Plan B: ${m} bundles cover both needs, the rest is bought at the cheaper price: ${m * cb} + ${r1} + ${r2} = ${mix}.`, { cols: 3 }));
            f.push(F([sep, mix], { 0: ["d", "plan A"], 1: ["h", "plan B"] }, `Take the cheaper plan: ${Math.min(sep, mix)}.`, { cols: 2 }));
            return f;
        } },
    { id: 28, slug: "find-the-index-of-the-first-occurrence-in-a-string", t: "Find the Index of the First Occurrence in a String", tag: "String matching", cx: "O(nm) time · O(1) space",
        gen: () => {
            const s = "sadbutsad", needle = "sad", a = [...s], f = [];
            f.push(F(a, {}, `Find "${needle}" in "${s}" by checking each possible starting position.`));
            for (let i = 0; i <= s.length - needle.length; i++) {
                let j = 0;
                while (j < needle.length && s[i + j] === needle[j])
                    j++;
                const m = {};
                for (let k = 0; k < j; k++)
                    m[i + k] = [j === needle.length ? "g" : "a"];
                f.push(F(a, m, `Start ${i}: matched ${j} character${j === 1 ? "" : "s"}${j === needle.length ? " — found it." : ` before the first mismatch.`}`));
                if (j === needle.length)
                    return f;
            }
            return f;
        } },
    { id: 3946, slug: "maximum-number-of-items-from-sale-i", t: "Maximum Number of Items From Sale I", tag: "Divisibility · counting", cx: "Budget-aware item selection",
        gen: () => {
            const factors = [6, 2, 3], prices = [2, 6, 4], bought = [2, 0, 1], budget = 9, f = [];
            f.push(F(factors, {}, "Each item shows its factor; prices are $2, $6, and $4. Budget: $9."));
            const cost = bought.reduce((sum, qty, i) => sum + qty * prices[i], 0);
            f.push(F(factors, { 0: ["g", "buy 2"], 2: ["g", "buy 1"] }, `Buy two of item 0 and one of item 2: ${cost} of ${budget} spent.`));
            const free = factors.map((_, j) => bought.reduce((sum, qty, i) => sum + (qty > 0 && i !== j && factors[j] % factors[i] === 0 ? 1 : 0), 0));
            f.push(F(factors, { 0: ["a", `+${free[0]} free`], 1: ["d"], 2: ["d"] }, "The purchased factor 3 divides factor 6, so item 0 is also free."));
            const total = bought.reduce((sum, qty) => sum + qty, 0) + free.reduce((sum, qty) => sum + qty, 0);
            f.push(F(factors, { 0: ["h", "2 + 1 free"], 2: ["g", "1 bought"] }, `${total} total copies, within budget.`, { cols: 3 }));
            return f;
        } },
    { id: 20, slug: "valid-parentheses", t: "Valid Parentheses", tag: "Stack", cx: "O(n) time · O(n) space",
        gen: () => {
            const a = [..."({[]})"], stack = [], closing = { ")": "(", "]": "[", "}": "{" }, f = [];
            f.push(F(a, {}, "Push each opening bracket. A closing bracket must match the stack top."));
            for (let i = 0; i < a.length; i++) {
                const m = {};
                if (closing[a[i]]) {
                    const top = stack.pop();
                    const opener = top === undefined ? "" : a[top];
                    const ok = opener === closing[a[i]];
                    if (top !== undefined)
                        m[top] = [ok ? "g" : "x", "top"];
                    m[i] = [ok ? "g" : "x", "close"];
                    f.push(F(a, m, `${a[i]} ${ok ? `matches ${opener}; pop it.` : "does not match the top."}`));
                }
                else {
                    stack.push(i);
                    m[i] = ["a", "push"];
                    stack.forEach((at, depth) => { if (at !== i) m[at] = ["", `stack ${depth + 1}`]; });
                    f.push(F(a, m, `${a[i]} opens a group; push it onto the stack.`));
                }
            }
            const m = {};
            a.forEach((_, i) => { m[i] = ["h"]; });
            f.push(F(a, m, stack.length === 0 ? "The stack is empty: every bracket was closed in the right order." : "Unmatched opening brackets remain."));
            return f;
        } },
    { id: 14, slug: "longest-common-prefix", t: "Longest Common Prefix", tag: "String scan", cx: "O(nm) time · O(1) space",
        gen: () => {
            const a = ["flower", "flow", "flight"], f = [];
            f.push(F(a, {}, "Compare the words one character column at a time."));
            let prefix = "";
            for (let i = 0; i < Math.min(...a.map((word) => word.length)); i++) {
                const chars = a.map((word) => word[i]), same = chars.every((ch) => ch === chars[0]), m = {};
                a.forEach((_, j) => { m[j] = [same ? "g" : "x", chars[j]]; });
                f.push(F(a, m, same ? `Column ${i + 1}: all have "${chars[0]}".` : `Column ${i + 1}: ${chars.join(" / ")} differ; stop here.`));
                if (!same)
                    break;
                prefix += chars[0];
            }
            const m = {};
            a.forEach((_, j) => { m[j] = ["h", prefix]; });
            f.push(F(a, m, `Longest common prefix: "${prefix}".`));
            return f;
        } },
    { id: 13, slug: "roman-to-integer", t: "Roman to Integer", tag: "Greedy · string scan", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [..."MCMXCIV"], value = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, f = [];
            let total = 0;
            f.push(F(a, {}, "A smaller symbol before a larger one is subtracted; otherwise add it."));
            for (let i = 0; i < a.length; i++) {
                const subtract = i + 1 < a.length && value[a[i]] < value[a[i + 1]], amount = subtract ? -value[a[i]] : value[a[i]], m = {};
                total += amount;
                for (let j = 0; j < i; j++)
                    m[j] = ["d"];
                m[i] = [subtract ? "a" : "g", `${amount > 0 ? "+" : ""}${amount}`];
                f.push(F(a, m, `${a[i]} ${subtract ? "comes before" : "is not before"} a larger symbol: ${amount > 0 ? "add" : "subtract"} ${value[a[i]]}. Total: ${total}.`));
            }
            const m = {};
            a.forEach((_, i) => { m[i] = ["h"]; });
            f.push(F(a, m, `MCMXCIV = ${total}.`));
            return f;
        } },
    { id: 441, slug: "arranging-coins", t: "Arranging Coins", tag: "Math · greedy", cx: "O(√n) time · O(1) space",
        gen: () => {
            const coins = 8, a = [1, 2, 3, 4, 5], f = [];
            let remaining = coins, rows = 0;
            f.push(F(a, {}, `${coins} coins: row r needs r coins. Build complete rows in order.`));
            for (let i = 0; i < a.length; i++) {
                const m = {};
                if (remaining >= a[i]) {
                    remaining -= a[i];
                    rows++;
                    m[i] = ["g", "complete"];
                    f.push(F(a, m, `Row ${a[i]} uses ${a[i]} coins. ${remaining} left.`));
                }
                else {
                    m[i] = ["x", "not enough"];
                    f.push(F(a, m, `${remaining} coins left, but row ${a[i]} needs ${a[i]}. Stop.`));
                    break;
                }
            }
            f.push(F(a, { [rows - 1]: ["h", `${rows} rows`] }, `Complete rows: ${rows}.`));
            return f;
        } },
    { id: 888, slug: "fair-candy-swap", t: "Fair Candy Swap", tag: "Hash set · arithmetic", cx: "O(n + m) time · O(m) space",
        gen: () => {
            const a = [1, 1, 2, 2], alice = [1, 1], bob = [2, 2], sumA = 2, sumB = 4, delta = (sumB - sumA) / 2, f = [];
            f.push(F(a, { 0: ["", "Alice"], 1: ["", "Alice"], 2: ["", "Bob"], 3: ["", "Bob"] }, "Alice has [1, 1]; Bob has [2, 2]. Find equal totals after swapping."));
            f.push(F(a, {}, `Alice totals ${sumA}, Bob totals ${sumB}. Alice needs a candy ${delta} larger than the one she gives.`));
            const wanted = alice[0] + delta, j = bob.indexOf(wanted);
            f.push(F(a, { 0: ["g", "give 1"], [alice.length + j]: ["h", "get 2"] }, `Swap Alice's 1 for Bob's 2: both totals become ${sumA + delta}.`));
            return f;
        } },
    { id: 744, slug: "find-smallest-letter-greater-than-target", t: "Find Smallest Letter Greater Than Target", tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const a = [..."cfj"], target = "d", f = [];
            let lo = 0, hi = a.length - 1, answer = 0;
            f.push(F(a, {}, `Find the first letter strictly greater than "${target}".`));
            while (lo <= hi) {
                const mid = (lo + hi) >> 1, goesRight = a[mid] <= target, m = {};
                m[mid] = ["a", "mid"];
                f.push(F(a, m, `${a[mid]} ${goesRight ? "≤" : ">"} ${target}: ${goesRight ? "discard it and search right." : "keep it; search left for an earlier answer."}`));
                if (goesRight)
                    lo = mid + 1;
                else {
                    answer = mid;
                    hi = mid - 1;
                }
            }
            f.push(F(a, { [answer]: ["h", "answer"] }, `The next greater letter is "${a[answer]}".`));
            return f;
        } },
    { id: 367, slug: "valid-perfect-square", t: "Valid Perfect Square", tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const x = 36, a = [1, 2, 3, 4, 5, 6, 7, 8], f = [];
            let lo = 0, hi = a.length - 1, answer = -1;
            f.push(F(a, {}, `Is ${x} a perfect square? Binary-search its possible integer root.`));
            while (lo <= hi) {
                const mid = (lo + hi) >> 1, square = a[mid] * a[mid];
                f.push(win(a, lo, hi, mid, `${a[mid]}² = ${square}: ${square === x ? "exact match." : square < x ? "too small." : "too large."}`));
                if (square === x) {
                    answer = mid;
                    break;
                }
                if (square < x)
                    lo = mid + 1;
                else
                    hi = mid - 1;
            }
            f.push(answer >= 0 ? done(a, answer, "root", `${x} is a perfect square: ${a[answer]}².`) : F(a, {}, `${x} is not a perfect square.`));
            return f;
        } },
    { id: 374, slug: "guess-number-higher-or-lower", t: "Guess Number Higher or Lower", tag: "Binary search", cx: "O(log n) time · O(1) space",
        gen: () => {
            const pick = 6, a = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], f = [];
            let lo = 0, hi = a.length - 1;
            f.push(F(a, {}, "The hidden number is between 1 and 10. Each guess says higher or lower."));
            while (lo <= hi) {
                const mid = (lo + hi) >> 1, guess = a[mid];
                f.push(win(a, lo, hi, mid, `Guess ${guess}: ${guess === pick ? "correct!" : guess < pick ? "too low; go higher." : "too high; go lower."}`));
                if (guess === pick)
                    return [...f, done(a, mid, "picked", `Found the number: ${pick}.`)];
                if (guess < pick)
                    lo = mid + 1;
                else
                    hi = mid - 1;
            }
            return f;
        } },
    { id: 560, slug: "subarray-sum-equals-k", t: "Subarray Sum Equals K", tag: "Prefix sum · hash map", cx: "O(n) time · O(n) space",
        gen: () => {
            const a = [1, 1, 1], k = 2, freq = new Map([[0, 1]]), f = [];
            let sum = 0, count = 0;
            f.push(F(a, {}, `Count subarrays summing to ${k} with prefix sums and their frequencies.`));
            a.forEach((value, i) => {
                sum += value;
                const found = freq.get(sum - k) || 0;
                count += found;
                freq.set(sum, (freq.get(sum) || 0) + 1);
                const m = {};
                for (let j = 0; j < i; j++)
                    m[j] = ["d"];
                m[i] = ["a", `sum ${sum}`];
                f.push(F(a, m, `Prefix ${sum}: ${found} earlier prefix${found === 1 ? "" : "es"} make a subarray of ${k}. Count: ${count}.`));
            });
            const m = {};
            a.forEach((_, i) => { m[i] = ["h"]; });
            f.push(F(a, m, `Found ${count} subarrays with sum ${k}.`));
            return f;
        } },
    { id: 455, slug: "assign-cookies", t: "Assign Cookies", tag: "Greedy · sorting", cx: "O(n log n + m log m) time",
        gen: () => {
            const greed = [1, 2, 3], a = [1, 1, 2, 3], f = [];
            let child = 0;
            f.push(F(a, {}, "Sort cookies by size. Give each child the smallest cookie that satisfies their greed."));
            for (let i = 0; i < a.length && child < greed.length; i++) {
                const m = {};
                if (a[i] >= greed[child]) {
                    m[i] = ["g", `child ${child + 1}`];
                    f.push(F(a, m, `Cookie ${a[i]} satisfies greed ${greed[child]}. Child ${++child} is content.`));
                }
                else {
                    m[i] = ["x", `too small for ${greed[child]}`];
                    f.push(F(a, m, `Cookie ${a[i]} is too small for greed ${greed[child]}; try the next cookie.`));
                }
            }
            f.push(F(a, { 0: ["h", "1"], 2: ["h", "2"], 3: ["h", "3"] }, `${child} children can be content.`));
            return f;
        } },
    { id: 344, slug: "reverse-string", t: "Reverse String", tag: "Two pointers · in place", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [..."hello"], f = [];
            let left = 0, right = a.length - 1;
            f.push(F(a, {}, "Swap the two ends, then move both pointers inward."));
            while (left < right) {
                f.push(F(a, { [left]: ["a", "left"], [right]: ["g", "right"] }, `Swap "${a[left]}" and "${a[right]}".`));
                [a[left], a[right]] = [a[right], a[left]];
                f.push(F(a, { [left]: ["g"], [right]: ["g"] }, `After swap: "${a.join("")}".`));
                left++;
                right--;
            }
            const m = {};
            a.forEach((_, i) => { m[i] = ["h"]; });
            f.push(F(a, m, `Reversed in place: "${a.join("")}".`));
            return f;
        } },
    { id: 283, slug: "move-zeroes", t: "Move Zeroes", tag: "Two pointers · in place", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [0, 1, 0, 3, 12], f = [];
            let write = 0;
            f.push(F(a.slice(), {}, "Write each non-zero at the next open position; zeros drift to the end."));
            for (let read = 0; read < a.length; read++) {
                if (a[read] !== 0) {
                    const value = a[read];
                    [a[write], a[read]] = [a[read], a[write]];
                    const m = { [write]: ["g", "write"], [read]: ["a", "read"] };
                    f.push(F(a.slice(), m, `${value} is non-zero. Move it to index ${write}.`));
                    write++;
                }
                else {
                    f.push(F(a.slice(), { [read]: ["d", "zero"] }, `Skip zero at index ${read}; keep scanning.`));
                }
            }
            const m = {};
            a.forEach((_, i) => { m[i] = i < write ? ["h"] : ["d", "zero"]; });
            f.push(F(a.slice(), m, `All non-zero values keep their order: [${a.join(", ")}].`));
            return f;
        } },
    { id: 26, slug: "remove-duplicates-from-sorted-array", t: "Remove Duplicates from Sorted Array", tag: "Two pointers · in place", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4], f = [];
            let write = 1;
            f.push(F(a.slice(), {}, "Keep one copy of each value. The write pointer marks the unique prefix."));
            for (let read = 1; read < a.length; read++) {
                const m = { [read]: ["a", "read"], [write - 1]: ["g", "last unique"] };
                if (a[read] !== a[write - 1]) {
                    a[write] = a[read];
                    m[write] = ["h", "keep"];
                    f.push(F(a.slice(), m, `${a[read]} differs from the last unique value; write it at ${write++}.`));
                }
                else {
                    f.push(F(a.slice(), m, `${a[read]} is a duplicate; skip it.`));
                }
            }
            const m = {};
            a.forEach((_, i) => { m[i] = i < write ? ["h"] : ["d"]; });
            f.push(F(a.slice(), m, `${write} unique values: [${a.slice(0, write).join(", ")}].`));
            return f;
        } },
    { id: 414, slug: "third-maximum-number", t: "Third Maximum Number", tag: "One pass · distinct values", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [2, 2, 3, 1], top = [], f = [];
            f.push(F(a, {}, "Track the three largest distinct values; ignore repeats."));
            a.forEach((value, i) => {
                if (!top.includes(value))
                    top.push(value);
                top.sort((x, y) => y - x);
                if (top.length > 3)
                    top.pop();
                const m = {};
                a.forEach((v, j) => { if (top.includes(v) && j <= i) m[j] = ["g", `#${top.indexOf(v) + 1}`]; });
                f.push(F(a, m, `Read ${value}. Largest distinct values so far: [${top.join(", ")}].`));
            });
            const answer = top.length === 3 ? top[2] : top[0];
            if (answer !== undefined)
                f.push(F(a, { [a.lastIndexOf(answer)]: ["h", "answer"] }, `Third maximum is ${top.length === 3 ? answer : `${answer} (fewer than three distinct values)`}.`));
            return f;
        } },
    { id: 389, slug: "find-the-difference", t: "Find the Difference", tag: "Frequency count", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [..."abcde"], counts = new Map(), f = [];
            [..."abcd"].forEach((ch) => counts.set(ch, (counts.get(ch) || 0) + 1));
            f.push(F(a, {}, "The second string has one extra letter. Count the first, then consume from the second."));
            for (let i = 0; i < a.length; i++) {
                const remaining = counts.get(a[i]) || 0, m = {};
                if (remaining > 0) {
                    counts.set(a[i], remaining - 1);
                    m[i] = ["g", "matched"];
                }
                else {
                    m[i] = ["h", "extra"];
                    f.push(F(a, m, `"${a[i]}" has no remaining match: it is the added letter.`));
                    break;
                }
                f.push(F(a, m, `Consume one "${a[i]}"; ${remaining - 1} remain.`));
            }
            return f;
        } },
    { id: 350, slug: "intersection-of-two-arrays-ii", t: "Intersection of Two Arrays II", tag: "Sort · two pointers", cx: "O(n log n + m log m) time",
        gen: () => {
            const a = [1, 1, 2, 2, 2, 2], split = 4, f = [];
            let i = 0, j = split;
            f.push(F(a, { 0: ["", "nums1"], [split]: ["", "nums2"] }, "Sort both arrays, then advance the pointer with the smaller value."));
            const result = [];
            while (i < split && j < a.length) {
                const m = { [i]: ["a", "nums1"], [j]: ["a", "nums2"] };
                if (a[i] === a[j]) {
                    result.push(a[i]);
                    m[i] = ["g", "match"];
                    m[j] = ["g", "match"];
                    f.push(F(a, m, `${a[i]} matches. Keep one copy and advance both pointers. Result: [${result.join(", ")}].`));
                    i++;
                    j++;
                }
                else if (a[i] < a[j]) {
                    f.push(F(a, m, `${a[i]} is smaller; advance nums1.`));
                    i++;
                }
                else {
                    f.push(F(a, m, `${a[j]} is smaller; advance nums2.`));
                    j++;
                }
            }
            f.push(F(a, { [split]: ["h", "intersection"] }, `Intersection, including duplicates: [${result.join(", ")}].`));
            return f;
        } },
    { id: 242, slug: "valid-anagram", t: "Valid Anagram", tag: "Frequency count", cx: "O(n) time · O(1) space",
        gen: () => {
            const a = [..."nagaram"], counts = new Map(), f = [];
            [..."anagram"].forEach((ch) => counts.set(ch, (counts.get(ch) || 0) + 1));
            f.push(F(a, {}, "Count letters in \"anagram\", then consume the letters in \"nagaram\"."));
            a.forEach((ch, i) => {
                const left = (counts.get(ch) || 0) - 1;
                counts.set(ch, left);
                const m = { [i]: [left >= 0 ? "g" : "x", `left ${left}`] };
                f.push(F(a, m, left >= 0 ? `Use one "${ch}"; ${left} remain.` : `No "${ch}" left: the words are not anagrams.`));
            });
            const m = {};
            a.forEach((_, i) => { m[i] = ["h"]; });
            f.push(F(a, m, "All counts balance to zero: the words are anagrams."));
            return f;
        } },
    { id: 217, slug: "contains-duplicate", t: "Contains Duplicate", tag: "Hash set", cx: "O(n) time · O(n) space",
        gen: () => {
            const a = [1, 2, 3, 1], seen = new Set(), f = [];
            f.push(F(a, {}, "Add each value to a set. A value already in the set is a duplicate."));
            for (let i = 0; i < a.length; i++) {
                const m = {};
                if (seen.has(a[i])) {
                    m[i] = ["h", "duplicate"];
                    f.push(F(a, m, `${a[i]} is already in the set: duplicate found.`));
                    return f;
                }
                seen.add(a[i]);
                m[i] = ["g", "new"];
                f.push(F(a, m, `Add ${a[i]} to the set.`));
            }
            return [...f, F(a, {}, "No duplicates found.")];
        } },
    { id: 27, slug: "remove-element", t: "Remove Element", tag: "Two pointers · in place", cx: "O(n) time · O(1) space",
      gen: () => [
        F([3, 2, 2, 3], {}, "Remove every 3 in place; keep the other values in order."),
        F([3, 2, 2, 3], { 0: ["x", "remove"], 1: ["g", "keep"] }, "Skip the first 3. Write 2 into the next kept slot."),
        F([2, 2, 2, 3], { 0: ["g"], 1: ["g"], 2: ["x", "remove"] }, "Keep the next 2. Skip the second 3."),
        F([2, 2, "_", "_"], { 0: ["h"], 1: ["h"] }, "New length: 2; the kept prefix is [2, 2].")
      ] },
    { id: 18, slug: "4sum", t: "4Sum", tag: "Sort · two pointers", cx: "O(n³) time · O(1) extra space",
      gen: () => [
        F([-2, -1, 0, 0, 1, 2], {}, "Sort first. Fix two values, then search the remaining pair with two pointers."),
        F([-2, -1, 0, 0, 1, 2], { 0: ["h", "i"], 1: ["a", "j"], 4: ["g", "left"], 5: ["g", "right"] }, "-2 + -1 + 1 + 2 = 0: found a quadruplet."),
        F([-2, -1, 0, 0, 1, 2], { 0: ["h"], 2: ["a"], 3: ["a"], 5: ["g"] }, "Skip duplicate fixed values; collect each unique combination once."),
        F(["[-2,-1,1,2]", "[-2,0,0,2]", "[-1,0,0,1]"], { 0: ["h"], 1: ["h"], 2: ["h"] }, "Unique quadruplets that sum to 0.")
      ] },
    { id: 15, slug: "3sum", t: "3Sum", tag: "Sort · two pointers", cx: "O(n²) time · O(1) extra space",
      gen: () => [
        F([-4, -1, -1, 0, 1, 2], {}, "Sort the array. For each first value, move two pointers inward."),
        F([-4, -1, -1, 0, 1, 2], { 1: ["h", "fixed"], 4: ["a", "left"], 5: ["g", "right"] }, "-1 + 1 + 2 = 2: too high, move right left."),
        F([-4, -1, -1, 0, 1, 2], { 1: ["h"], 2: ["a"], 3: ["g"] }, "-1 + 0 + 1 = 0: record it, then skip duplicates."),
        F(["[-1,-1,2]", "[-1,0,1]"], { 0: ["h"], 1: ["h"] }, "Two unique triplets sum to zero.")
      ] },
    { id: 349, slug: "intersection-of-two-arrays", t: "Intersection of Two Arrays", tag: "Hash set", cx: "O(n + m) time · O(n) space",
      gen: () => [
        F([1, 2, 2, 1, 2, 2], { 0: ["", "nums1"], 4: ["", "nums2"] }, "Put nums1 in a set. Scan nums2 and keep each shared value once."),
        F([1, 2, 2, 1, 2, 2], { 1: ["g", "set"], 4: ["a", "check"] }, "2 is in both arrays; add it to the result."),
        F([1, 2, 2, 1, 2, 2], { 5: ["d", "already added"] }, "The second 2 is already in the result, so ignore it."),
        F([2], { 0: ["h", "intersection"] }, "Unique intersection: [2].")
      ] },
    { id: 287, slug: "find-the-duplicate-number", t: "Find the Duplicate Number", tag: "Floyd cycle detection", cx: "O(n) time · O(1) space",
      gen: () => [
        F([1, 3, 4, 2, 2], {}, "Treat each value as the next array index. The duplicate creates a cycle."),
        F([1, 3, 4, 2, 2], { 0: ["a", "slow = 1"], 1: ["g", "fast = 3"] }, "Start at index 0: slow reaches 1; fast reaches 3."),
        F([1, 3, 4, 2, 2], { 1: ["a", "slow = 3"], 2: ["g", "fast = 4"] }, "Next, slow reaches 3 and fast reaches 4."),
        F([1, 3, 4, 2, 2], { 2: ["h", "meet = 4"] }, "One more step: both pointers meet at value 4 inside the cycle."),
        F([1, 3, 4, 2, 2], { 0: ["a", "reset"], 3: ["g", "walk together"] }, "Reset one pointer to index 0; advance both one step at a time."),
        F([1, 3, 4, 2, 2], { 3: ["h", "duplicate"], 4: ["h", "duplicate"] }, "They meet at value 2, the duplicate.")
      ] },
    { id: 2965, slug: "find-missing-and-repeated-values", t: "Find Missing and Repeated Values", tag: "Matrix · frequency count", cx: "O(n²) time · O(n²) space",
      gen: () => [
        F([1, 3, 2, 2], {}, "Flatten the 2×2 grid. Expected values are 1 through 4."),
        F([1, 3, 2, 2], { 2: ["a", "seen"], 3: ["x", "repeat"] }, "2 appears twice; mark it as the repeated value."),
        F([1, 3, 2, 2], { 0: ["g"], 1: ["g"], 2: ["g"], 3: ["x"] }, "The value 4 never appeared."),
        F([2, 4], { 0: ["h", "repeated"], 1: ["a", "missing"] }, "Return [repeated, missing] = [2, 4].")
      ] },
    { id: 1, slug: "two-sum", t: "Two Sum", tag: "Hash map", cx: "O(n) time · O(n) space",
      gen: () => [
        F([2, 7, 11, 15], {}, "For each value, look up the complement target − value."),
        F([2, 7, 11, 15], { 0: ["a", "2"], 1: ["g", "need 7"] }, "Target 9: after 2, store its index; the needed complement is 7."),
        F([2, 7, 11, 15], { 0: ["h", "index 0"], 1: ["h", "index 1"] }, "7 is already in the map. Answer: indices [0, 1].")
      ] },
    { id: 54, slug: "spiral-matrix", t: "Spiral Matrix", tag: "Matrix · boundaries", cx: "O(mn) time · O(1) extra space",
      gen: () => [
        F([1, 2, 3, 4, 5, 6, 7, 8, 9], { 0: ["a"], 1: ["a"], 2: ["a"] }, "Read the top row from left to right."),
        F([1, 2, 3, 4, 5, 6, 7, 8, 9], { 2: ["g"], 5: ["a"], 8: ["a"] }, "Turn down the right edge, then sweep the bottom row left."),
        F([1, 2, 3, 4, 5, 6, 7, 8, 9], { 6: ["g"], 3: ["a"], 4: ["h", "center"] }, "Move up the left edge; the remaining cell is the center."),
        F([1, 2, 3, 6, 9, 8, 7, 4, 5], {}, "Spiral order: [1, 2, 3, 6, 9, 8, 7, 4, 5].")
      ] },
    { id: 240, slug: "search-a-2d-matrix-ii", t: "Search a 2D Matrix II", tag: "Matrix · staircase search", cx: "O(m + n) time · O(1) space",
      gen: () => [
        F([15, 11, 7, 4, 5], {}, "Start at the top-right of the sorted matrix; each move removes a row or column."),
        F([15, 11, 7, 4, 5], { 0: ["x", "too large"], 1: ["x"], 2: ["x"], 3: ["a", "go down"] }, "15, 11, and 7 are too large. At 4, move down."),
        F([15, 11, 7, 4, 5], { 4: ["h", "found"] }, "5 equals the target. Found it in O(m + n) steps.")
      ] },
    { id: 74, slug: "search-a-2d-matrix", t: "Search a 2D Matrix", tag: "Matrix · binary search", cx: "O(log(mn)) time · O(1) space",
      gen: () => [
        F([1, 3, 5, 7, 10, 11, 16, 20, 23, 30, 34, 60], {}, "Treat the sorted rows as one continuous array; target = 3."),
        F([1, 3, 5, 7, 10, 11, 16, 20, 23, 30, 34, 60], { 5: ["a", "mid"] }, "Middle value 11 is too large; search the left half."),
        F([1, 3, 5, 7, 10, 11, 16, 20, 23, 30, 34, 60], { 1: ["h", "found"] }, "3 is at flattened index 1 (row 0, column 1).")
      ] },
    { id: 231, slug: "power-of-two", t: "Power of Two", tag: "Bit manipulation", cx: "O(1) time · O(1) space",
      gen: () => [
        F([16], {}, "A positive number is a power of two if it has exactly one set bit."),
        F([16, 8, 4, 2, 1], { 0: ["a", "16"], 1: ["a", "÷2"], 2: ["a"], 3: ["a"], 4: ["g", "1"] }, "16 → 8 → 4 → 2 → 1 by halving."),
        F([1], { 0: ["h", "yes"] }, "Reached 1 without a remainder: 16 is a power of two.")
      ] },
    { id: 171, slug: "excel-sheet-column-number", t: "Excel Sheet Column Number", tag: "Base conversion", cx: "O(n) time · O(1) space",
      gen: () => [
        F(["A", "B"], {}, "Read the column title as base 26, with A = 1 through Z = 26."),
        F(["A", "B"], { 0: ["a", "1"], 1: ["g", "2"] }, "AB: start at 0, then 0 × 26 + 1; next 1 × 26 + 2."),
        F([28], { 0: ["h", "column"] }, "Column number: 28.")
      ] },
    { id: 168, slug: "excel-sheet-column-title", t: "Excel Sheet Column Title", tag: "Base conversion", cx: "O(log₍₂₆₎ n) time · O(1) space",
      gen: () => [
        F([28], {}, "Convert 28 to Excel letters using one-based base 26."),
        F([28, 1, 0], { 1: ["a", "remainder 1"] }, "Subtract one before each division: remainder 1 maps to B."),
        F([1, 0], { 0: ["a", "remainder 0"] }, "Next remainder 0 maps to A. Read remainders backward."),
        F(["A", "B"], { 0: ["h"], 1: ["h"] }, "28 becomes AB.")
      ] },
    { id: 67, slug: "add-binary", t: "Add Binary", tag: "Carry · right-to-left scan", cx: "O(max(n,m)) time · O(1) extra space",
      gen: () => [
        F(["1", "1"], {}, "Add the binary digits from right to left, carrying values above 1."),
        F(["1", "1"], { 1: ["a", "1 + 1"], 0: ["g", "carry 1"] }, "1 + 1 = 10: write 0 and carry 1."),
        F(["1", "0", "0"], { 0: ["h"], 1: ["h"], 2: ["h"] }, "The remaining 1 plus carry gives 100.")
      ] },
    { id: 2133, slug: "check-if-every-row-and-column-contains-all-numbers", t: "Check if Every Row and Column Contains All Numbers", tag: "Matrix · sets", cx: "O(n²) time · O(n) space",
      gen: () => [
        F([1, 2, 3, 3, 1, 2, 2, 3, 1], { 0: ["", "row 1"], 3: ["", "row 2"], 6: ["", "row 3"] }, "Each row and column must contain 1, 2, and 3 exactly once."),
        F([1, 2, 3, 3, 1, 2, 2, 3, 1], { 0: ["g"], 1: ["g"], 2: ["g"], 3: ["g"], 4: ["g"], 5: ["g"] }, "Every row has three distinct values."),
        F([1, 2, 3, 3, 1, 2, 2, 3, 1], { 0: ["h"], 3: ["h"], 6: ["h"], 1: ["h"], 4: ["h"], 7: ["h"], 2: ["h"], 5: ["h"], 8: ["h"] }, "Every column also contains all values: true.")
      ] },
    { id: 2319, slug: "check-if-matrix-is-x-matrix", t: "Check if Matrix Is X-Matrix", tag: "Matrix · diagonals", cx: "O(n²) time · O(1) space",
      gen: () => [
        F([2, 0, 0, 1, 0, 3, 1, 0, 0, 5, 2, 0, 4, 0, 0, 2], {}, "An X-matrix has non-zero diagonal cells and zero elsewhere."),
        F([2, 0, 0, 1, 0, 3, 1, 0, 0, 5, 2, 0, 4, 0, 0, 2], { 0: ["g", "diagonal"], 3: ["g", "diagonal"], 5: ["g", "diagonal"], 6: ["g", "diagonal"], 9: ["g", "diagonal"], 10: ["g", "diagonal"], 12: ["g", "diagonal"], 15: ["g", "diagonal"] }, "All main and anti-diagonal values are non-zero."),
        F([2, 0, 0, 1, 0, 3, 1, 0, 0, 5, 2, 0, 4, 0, 0, 2], { 1: ["h", "zero"], 2: ["h", "zero"], 4: ["h", "zero"], 7: ["h", "zero"], 8: ["h", "zero"], 11: ["h", "zero"], 13: ["h", "zero"], 14: ["h", "zero"] }, "All off-diagonal values are zero: this is an X-matrix.")
      ] },
    { id: 1572, slug: "matrix-diagonal-sum", t: "Matrix Diagonal Sum", tag: "Matrix · diagonals", cx: "O(n) time · O(1) space",
      gen: () => [
        F([1, 2, 3, 4, 5, 6, 7, 8, 9], {}, "Add both diagonals of the 3×3 matrix."),
        F([1, 2, 3, 4, 5, 6, 7, 8, 9], { 0: ["a"], 4: ["a"], 8: ["a"] }, "Main diagonal: 1 + 5 + 9 = 15."),
        F([1, 2, 3, 4, 5, 6, 7, 8, 9], { 2: ["g"], 4: ["g"], 6: ["g"] }, "Other diagonal: 3 + 5 + 7 = 15; subtract center 5 once."),
        F([25], { 0: ["h", "sum"] }, "Diagonal sum: 15 + 15 − 5 = 25.")
      ] },
    { id: 9, slug: "palindrome-number", t: "Palindrome Number", tag: "Two pointers", cx: "O(log n) time · O(1) space",
      gen: () => [
        F([1, 2, 1], {}, "Compare the first and last digits, then move inward."),
        F([1, 2, 1], { 0: ["g", "left"], 2: ["g", "right"] }, "1 equals 1; the outer digits match."),
        F([1, 2, 1], { 1: ["h", "middle"] }, "The middle digit needs no comparison: 121 is a palindrome.")
      ] },
    { id: 7, slug: "reverse-integer", t: "Reverse Integer", tag: "Math · digit extraction", cx: "O(log n) time · O(1) space",
      gen: () => [
        F([123], {}, "Pop one last digit at a time and append it to the reversed number."),
        F([123, 3], { 0: ["a", "123 % 10"], 1: ["g", "reversed"] }, "Pop 3: reversed = 0 × 10 + 3."),
        F([123, 32], { 0: ["a"], 1: ["g"] }, "Pop 2, then 1: reversed becomes 321."),
        F([321], { 0: ["h", "result"] }, "Return 321, after checking the 32-bit signed bounds.")
      ] },
    { id: 62, slug: "unique-paths", t: "Unique Paths", tag: "Dynamic programming", cx: "O(mn) time · O(n) space",
      gen: () => [
        F([1, 1, 1, 1, 1, 1, 1, 1, 1], {}, "In a 3×3 grid, each cell's paths are from above plus from the left."),
        F([1, 1, 1, 1, 2, 3, 1, 3, 6], { 3: ["a"], 4: ["a"], 5: ["a"], 6: ["g"], 7: ["g"], 8: ["h"] }, "Fill row by row: the bottom-right cell gets 3 + 3 = 6."),
        F([6], { 0: ["h", "paths"] }, "There are 6 unique paths to the destination.")
      ] },
    { id: 45, slug: "jump-game-ii", t: "Jump Game II", tag: "Greedy · reach layers", cx: "O(n) time · O(1) space",
      gen: () => [
        F([2, 3, 1, 1, 4], {}, "Track the farthest reach in the current jump layer."),
        F([2, 3, 1, 1, 4], { 0: ["a", "reach 2"], 1: ["g", "reach 4"] }, "From index 0, reach 2. Index 1 extends the next layer to 4."),
        F([2, 3, 1, 1, 4], { 1: ["h", "jump 1"], 4: ["g", "finish"] }, "Crossing the layer boundary uses jump 1; the next layer reaches the end."),
        F([2], { 0: ["h", "jumps"] }, "Minimum jumps to the last index: 2.")
      ] },
    { id: 22, slug: "generate-parentheses", t: "Generate Parentheses", tag: "Backtracking", cx: "O(4ⁿ/√n) time · O(n) space",
      gen: () => [
        F([""], {}, "Build strings by adding '(' while opens < 3 and ')' while closes < opens."),
        F(["(((", "(()", "(())"], { 0: ["a"], 1: ["g"], 2: ["h"] }, "Backtrack whenever a prefix would have more closing than opening brackets."),
        F(["((()))", "(()())", "(())()", "()(())", "()()()"], { 0: ["h"], 1: ["h"], 2: ["h"], 3: ["h"], 4: ["h"] }, "All 5 balanced strings for n = 3.")
      ] },
    { id: 5, slug: "longest-palindromic-substring", t: "Longest Palindromic Substring", tag: "Expand around center", cx: "O(n²) time · O(1) space",
      gen: () => [
        F([..."babad"], {}, "Try each character and gap as a palindrome center; expand while both sides match."),
        F([..."babad"], { 0: ["a"], 1: ["g", "center"], 2: ["a"] }, "Center at index 1 expands to 'bab'."),
        F([..."babad"], { 1: ["a"], 2: ["g", "center"], 3: ["a"] }, "Another center gives 'aba', also length 3."),
        F([..."bab"], { 0: ["h"], 1: ["h"], 2: ["h"] }, "A longest palindromic substring is 'bab'.")
      ] },
    { id: 204, slug: "count-primes", t: "Count Primes", tag: "Sieve of Eratosthenes", cx: "O(n log log n) time · O(n) space",
      gen: () => [
        F([2, 3, 4, 5, 6, 7, 8, 9], {}, "Count primes less than 10. Start by assuming every number is prime."),
        F([2, 3, 4, 5, 6, 7, 8, 9], { 0: ["g", "prime"], 2: ["x", "4"], 4: ["x", "6"], 6: ["x", "8"] }, "Keep 2; mark its multiples as composite."),
        F([2, 3, 4, 5, 6, 7, 8, 9], { 1: ["g", "prime"], 5: ["x", "9"] }, "Keep 3; mark 9. Remaining unmarked values are prime."),
        F([2, 3, 5, 7], { 0: ["h"], 1: ["h"], 2: ["h"], 3: ["h"] }, "Primes below 10: 2, 3, 5, 7. Count = 4.")
      ] },
    { id: 134, slug: "gas-station", t: "Gas Station", tag: "Greedy · running balance", cx: "O(n) time · O(1) space",
      gen: () => [
        F([1, 2, 3, 4, 5], {}, "Gas = [1,2,3,4,5], cost = [3,4,5,1,2]. Track total and current tank."),
        F([1, 2, 3, 4, 5], { 0: ["x", "tank −2"], 1: ["a", "restart"], 2: ["a"] }, "Tank goes negative at station 0; any start through here fails. Try 1."),
        F([1, 2, 3, 4, 5], { 1: ["x", "tank −2"], 2: ["a", "restart"], 3: ["g"], 4: ["g"] }, "It fails again at 1, so start at 2; station 2 also resets."),
        F([3, 4, 5, 1, 2], { 0: ["g"], 1: ["g"], 2: ["g"], 3: ["h", "start"] }, "Total gas equals total cost. Starting at station 3 completes the circuit.")
      ] },
    { id: 6, slug: "zigzag-conversion", t: "Zigzag Conversion", tag: "String · row traversal", cx: "O(n) time · O(n) space",
      gen: () => [
        F([..."PAYPALISHIRING"], {}, "Write characters down and diagonally up across 3 rows."),
        F(["P", "A", "Y", "P", "A", "L", "I", "S", "H", "I", "R", "I", "N", "G"], { 0: ["g", "top"], 4: ["g", "top"], 8: ["g", "top"], 12: ["g", "top"], 1: ["a", "middle"], 2: ["h", "bottom"] }, "Rows collect: P A H N / APLSIIG / YIR."),
        F([..."PAHNAPLSIIGYIR"], {}, "Read row by row: PAHNAPLSIIGYIR.")
      ] },
    { id: 443, slug: "string-compression", t: "String Compression", tag: "Two pointers · in place", cx: "O(n) time · O(1) space",
      gen: () => [
        F([..."aabbccc"], {}, "Scan each run of equal characters and write its character plus count."),
        F([..."aabbccc"], { 0: ["g", "a"], 1: ["g", "×2"], 2: ["a", "b"], 3: ["a", "×2"] }, "Runs: aa → a2, bb → b2."),
        F(["a", "2", "b", "2", "c", "3", "_"], { 0: ["h"], 1: ["h"], 2: ["h"], 3: ["h"], 4: ["h"], 5: ["h"] }, "Compressed prefix is a2b2c3; return length 6.")
      ] },
    { id: 509, slug: "fibonacci-number", t: "Fibonacci Number", tag: "Dynamic programming", cx: "O(n) time · O(1) space",
      gen: () => [
        F([0, 1], {}, "Start with F(0)=0 and F(1)=1. Each next value is the previous two."),
        F([0, 1, 1, 2], { 1: ["a"], 2: ["g"], 3: ["h"] }, "F(2)=1, F(3)=2."),
        F([0, 1, 1, 2, 3, 5], { 4: ["a"], 5: ["h", "answer"] }, "F(4)=3, F(5)=5.")
      ] },
    { id: 392, slug: "is-subsequence", t: "Is Subsequence", tag: "Two pointers", cx: "O(n) time · O(1) space",
      gen: () => [
        F(["a", "c", "e", "a", "b", "c", "d", "e"], { 0: ["", "s"], 3: ["", "t"] }, "Check whether 'ace' appears in 'abcde' in the same order."),
        F(["a", "c", "e", "a", "b", "c", "d", "e"], { 0: ["g", "match"], 5: ["g", "match"] }, "Match 'a', then keep scanning until 'c' appears."),
        F(["a", "c", "e", "a", "b", "c", "d", "e"], { 2: ["h", "done"], 7: ["g", "match"] }, "Match the final 'e'. Every character of s was found in order.")
      ] },
    { id: 338, slug: "counting-bits", t: "Counting Bits", tag: "Dynamic programming · bits", cx: "O(n) time · O(n) space",
      gen: () => [
        F([0, 1, 2, 3, 4, 5], {}, "For each number i, use bits[i] = bits[i >> 1] + (i & 1)."),
        F([0, 1, 1, 2, 1, 2], { 0: ["g", "0"], 1: ["g", "1"], 2: ["a", "10"], 3: ["a", "11"] }, "2 has one set bit; 3 has two."),
        F([0, 1, 1, 2, 1, 2], { 4: ["h", "100"], 5: ["h", "101"] }, "Counts for 0 through 5: [0, 1, 1, 2, 1, 2].")
      ] },
    { id: 63, slug: "unique-paths-ii", t: "Unique Paths II", tag: "Dynamic programming · grid", cx: "O(mn) time · O(n) space",
      gen: () => [
        F([1, 1, 1, 1, 0, 1, 1, 1, 1], {}, "Count paths in a 3×3 grid; the center cell is blocked."),
        F([1, 1, 1, 1, 0, 1, 1, 1, 2], { 4: ["x", "obstacle"], 8: ["a", "from above + left"] }, "The obstacle gets 0 paths. Other cells sum paths from above and left."),
        F([2], { 0: ["h", "paths"] }, "There are 2 paths around the obstacle.")
      ] },
    { id: 151, slug: "reverse-words-in-a-string", t: "Reverse Words in a String", tag: "String · split and reverse", cx: "O(n) time · O(n) space",
      gen: () => [
        F(["the", "sky", "is", "blue"], {}, "Trim extra spaces, split into words, then reverse their order."),
        F(["the", "sky", "is", "blue"], { 0: ["a"], 3: ["g", "last word"] }, "Take 'blue' first; continue from the end."),
        F(["blue", "is", "sky", "the"], { 0: ["h"], 1: ["h"], 2: ["h"], 3: ["h"] }, "Result: 'blue is sky the'.")
      ] },
    { id: 1668, slug: "maximum-repeating-substring", t: "Maximum Repeating Substring", tag: "String scan", cx: "O(nk) time · O(1) space",
      gen: () => [
        F([..."ababc"], {}, "Sequence is 'ababc'; word is 'ab'. Count consecutive copies from each start."),
        F([..."ababc"], { 0: ["g", "ab"], 2: ["g", "ab"] }, "Starting at index 0, 'ab' repeats twice."),
        F([2], { 0: ["h", "max copies"] }, "The maximum repeating value is 2.")
      ] },
    { id: 567, slug: "permutation-in-string", t: "Permutation in String", tag: "Sliding window · counts", cx: "O(n) time · O(1) space",
      gen: () => [
        F([..."eidbaooo"], {}, "Find a length-2 window with the same letter counts as 'ab'."),
        F([..."eidbaooo"], { 2: ["a"], 3: ["a"] }, "Slide the window one character at a time; 'db' is not a match."),
        F([..."eidbaooo"], { 3: ["h", "b"], 4: ["g", "a"] }, "Window 'ba' has the same counts as 'ab': true.")
      ] },
    { id: 1910, slug: "remove-all-occurrences-of-a-substring", t: "Remove All Occurrences of a Substring", tag: "String · stack", cx: "O(nm) time · O(n) space",
      gen: () => [
        F([..."daabcbaabcbc"], {}, "Repeatedly remove the leftmost occurrence of 'abc'."),
        F([..."daabcbaabcbc"], { 2: ["x"], 3: ["x"], 4: ["x"] }, "Remove the first 'abc'; keep scanning the joined string."),
        F([..."dabaabcbc"], { 4: ["x"], 5: ["x"], 6: ["x"] }, "Remove the next 'abc'; repeat after the new characters meet."),
        F([..."dab"], { 0: ["h"], 1: ["h"], 2: ["h"] }, "No 'abc' remains. Result: 'dab'.")
      ] },
    { id: 125, slug: "valid-palindrome", t: "Valid Palindrome", tag: "Two pointers · filtering", cx: "O(n) time · O(1) space",
      gen: () => [
        F([..."racecar"], {}, "Ignore punctuation and case, then compare from both ends."),
        F([..."racecar"], { 0: ["g", "r"], 6: ["g", "r"] }, "Outer letters match. Move both pointers inward."),
        F([..."racecar"], { 1: ["g", "a"], 5: ["g", "a"], 2: ["g", "c"], 4: ["g", "c"] }, "Every mirrored pair matches; 'racecar' is a palindrome.")
      ] },
    { id: 343, slug: "integer-break", t: "Integer Break", tag: "Dynamic programming", cx: "O(n²) time · O(n) space",
      gen: () => [
        F([2, 3, 4, 5, 6, 7, 8, 9, 10], {}, "Break 10 into at least two positive integers to maximize their product."),
        F([3, 3, 4], { 0: ["a", "3"], 1: ["a", "3"], 2: ["g", "4"] }, "The best split is 3 + 3 + 4."),
        F([3, 3, 4, 36], { 0: ["h"], 1: ["h"], 2: ["h"], 3: ["h", "product"] }, "Product 3 × 3 × 4 = 36, the maximum.")
      ] },
    { id: 55, slug: "jump-game", t: "Jump Game", tag: "Greedy · reach tracking", cx: "O(n) time · O(1) space",
      gen: () => [
        F([2, 3, 1, 1, 4], {}, "Track the farthest index reachable from any position so far."),
        F([2, 3, 1, 1, 4], { 0: ["a", "reach 2"], 1: ["g", "reach 4"] }, "Index 0 reaches 2; index 1 extends reach to the last index."),
        F([2, 3, 1, 1, 4], { 4: ["h", "reachable"] }, "The farthest reach is 4, so the end is reachable.")
      ] },
    { id: 119, slug: "pascals-triangle-ii", t: "Pascal's Triangle II", tag: "Dynamic programming · in place", cx: "O(k²) time · O(k) space",
      gen: () => [
        F([1], {}, "Build row 3 in one array, updating from right to left."),
        F([1, 2, 1], { 1: ["a", "1 + 1"] }, "Each inner value is the sum of the two values above it."),
        F([1, 3, 3, 1], { 0: ["h"], 1: ["h"], 2: ["h"], 3: ["h"] }, "Row 3: [1, 3, 3, 1].")
      ] },
    { id: 118, slug: "pascals-triangle", t: "Pascal's Triangle", tag: "Dynamic programming", cx: "O(n²) time · O(n²) space",
      gen: () => [
        F(["1"], {}, "Start with the single value 1; each new row begins and ends with 1."),
        F(["1", "1 1", "1 2 1"], { 1: ["a", "1 + 1"] }, "Inner values sum the two values above."),
        F(["1", "1 1", "1 2 1", "1 3 3 1", "1 4 6 4 1"], { 0: ["h"], 1: ["h"], 2: ["h"], 3: ["h"], 4: ["h"] }, "Five rows of Pascal's triangle.")
      ] },
    { id: 70, slug: "climbing-stairs", t: "Climbing Stairs", tag: "Dynamic programming", cx: "O(n) time · O(1) space",
      gen: () => [
        F([1, 2], {}, "To reach step n, come from n−1 or n−2."),
        F([1, 2, 3, 5, 8], { 2: ["a", "1 + 2"], 3: ["a", "2 + 3"] }, "Ways follow Fibonacci: 1, 2, 3, 5, 8."),
        F([8], { 0: ["h", "ways"] }, "There are 8 ways to climb 5 steps.")
      ] },
    { id: 268, slug: "missing-number", t: "Missing Number", tag: "Math · sum", cx: "O(n) time · O(1) space",
      gen: () => [
        F([3, 0, 1], {}, "Values should be 0 through 3. Compare expected and actual sums."),
        F([0, 1, 2, 3], { 0: ["a"], 1: ["a"], 2: ["a"], 3: ["g", "expected"] }, "Expected sum = 3 × 4 / 2 = 6; actual sum = 4."),
        F([2], { 0: ["h", "missing"] }, "6 − 4 = 2, so the missing number is 2.")
      ] },
    { id: 875, slug: "koko-eating-bananas", t: "Koko Eating Bananas", tag: "Binary search · answer space", cx: "O(n log m) time · O(1) space",
      gen: () => [
        F([3, 6, 7, 11], {}, "Find the minimum eating speed that finishes four piles in 8 hours."),
        F([3, 6, 7, 11], { 0: ["a", "speed 6"], 1: ["a"], 2: ["a"], 3: ["a"] }, "At speed 6, total hours = 1 + 1 + 2 + 2 = 6: fast enough."),
        F([3, 6, 7, 11], { 0: ["g", "speed 4"], 1: ["g"], 2: ["g"], 3: ["g"] }, "Binary search lower: speed 4 takes 1 + 2 + 2 + 3 = 8 hours."),
        F([4], { 0: ["h", "minimum speed"] }, "Minimum valid speed: 4 bananas per hour.")
      ] },
    { id: 153, slug: "find-minimum-in-rotated-sorted-array", t: "Find Minimum in Rotated Sorted Array", tag: "Binary search", cx: "O(log n) time · O(1) space",
      gen: () => [
        F([3, 4, 5, 1, 2], {}, "The pivot is where the rotated array becomes smaller."),
        F([3, 4, 5, 1, 2], { 2: ["a", "mid"], 4: ["g", "right"] }, "5 is greater than the right end 2; the minimum is to the right."),
        F([3, 4, 5, 1, 2], { 3: ["h", "minimum"] }, "The search converges on 1, the minimum.")
      ] },
];
function initProblems() {
    const grid = document.getElementById("lcgrid");
    if (!grid)
        return;
    PROBLEMS.forEach((p) => {
        const frames = p.gen();
        const card = document.createElement("article");
        card.className = "viz lc";
        card.setAttribute("aria-label", `LeetCode ${p.id}: ${p.t}, animated walkthrough`);
        card.innerHTML = `<div class="viz-top"><span>#${p.id}</span><span>${p.tag}</span></div><h3>${p.t}</h3>` +
            `<div class="stage" aria-hidden="true"></div><p class="note"></p>` +
            `<div class="viz-code"><span>${p.cx}</span><a href="https://leetcode.com/problems/${p.slug}/" target="_blank" rel="noopener">Solve ↗</a></div>`;
        grid.appendChild(card);
        const stage = card.querySelector(".stage");
        const note = card.querySelector(".note");
        const show = (f) => {
            if (stage.children.length !== f.a.length) {
                stage.innerHTML = f.a.map(() => `<div class="c"><i class="b"></i><span class="v"></span><small></small></div>`).join("");
            }
            const max = Math.max(...f.a.map(Number));
            stage.classList.toggle("barmode", !!f.bar);
            stage.style.setProperty("--cols", String(f.cols || f.a.length));
            f.a.forEach((v, i) => {
                const c = stage.children[i];
                const m = f.m[i] || [""];
                c.className = "c " + (m[0] || "");
                c.children[0].style.height = f.bar ? `${8 + Math.round((56 * Number(v)) / max)}px` : "0px";
                c.children[1].textContent = String(v);
                c.children[2].textContent = m[1] || "";
            });
            note.textContent = f.n;
        };
        if (reduceMotion) {
            show(frames[frames.length - 1]);
            return;
        }
        show(frames[0]);
        let idx = 0, timer = 0, running = false;
        const step = () => {
            show(frames[idx]);
            const last = idx === frames.length - 1;
            idx = last ? 0 : idx + 1;
            timer = window.setTimeout(step, last ? 2600 : 1150);
        };
        /* Only animate cards that are on screen */
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting && !running) {
                    running = true;
                    step();
                }
                else if (!e.isIntersecting && running) {
                    running = false;
                    window.clearTimeout(timer);
                }
            });
        }, { threshold: 0.2 });
        io.observe(card);
    });
    const sorting = document.querySelector(".sortwrap");
    if (sorting)
        grid.insertBefore(sorting, grid.children[3] || null);
}
initProblems();
/* ---------- Shared rolling cards ---------- */
function autoRoll(track, label, showCounter = true) {
    if (!track || !track.children.length || reduceMotion)
        return;
    const sec = track.closest("section");
    if (!sec)
        return;
    sec.classList.add("autoroll");
    const stage = document.createElement("div");
    stage.className = showCounter ? "lcauto" : "lcauto no-hud";
    if (showCounter)
        stage.innerHTML = `<div class="lchud" aria-hidden="true"><span>${label}</span><span class="lcn"></span></div>`;
    track.parentNode.insertBefore(stage, track);
    stage.appendChild(track);
    track.classList.add("roll-track");
    const isList = track.tagName === "UL";
    if (isList)
        track.setAttribute("role", "list");
    const slots = Array.from(track.children).map((c) => {
        const s = document.createElement("div");
        s.className = "slot3d";
        if (isList)
            s.setAttribute("role", "listitem");
        if (c.classList.contains("sortwrap"))
            s.classList.add("sort-slot");
        track.replaceChild(s, c);
        s.appendChild(c);
        return s;
    });
    const cnt = showCounter ? stage.querySelector(".lcn") : null;
    const originalSlotCount = slots.length;
    const originalSlots = slots.slice();
    const glowCenteredProjects = track.matches(".projects, .credentials");
    const SPEED = 150; /* px per second */
    let cw = 0, w = 0, L = 1, gap = 30, lefts = [];
    let t = 0, speed = 0, last = 0, raf = 0;
    let playing = false, hover = false, drag = false, dragX = 0, push = 0, vel = 0, idle = 0, moved = 0, scrollingUntil = 0;
    let wheelDelta = 0, wheelConsumed = false, wheelResetTimer = 0;
    const paint = () => {
        const xmin = -w - 140;
        const fadeWidth = Math.max(w, cw * 0.15);
        let near = 0, nd = 9;
        slots.forEach((c, i) => {
            let x = lefts[i] - t;
            x = ((((x - xmin) % L) + L) % L) + xmin; /* wrap around: cards leave on the left and return on the right */
            const d = Math.max(-1.3, Math.min(1.3, (x + w / 2 - cw / 2) / (cw / 2)));
            const a = Math.abs(d);
            if (glowCenteredProjects)
                c.classList.toggle("is-centered", a < 0.2);
            if (a < nd) {
                nd = a;
                near = i % originalSlotCount;
            }
            c.style.transform = `translate3d(${(x - lefts[i]).toFixed(1)}px,0,0) perspective(1100px) translateZ(${(-a * 160).toFixed(0)}px) rotateY(${(d * 36).toFixed(1)}deg) scale(${(1 - a * 0.055).toFixed(3)})`;
            const edgeFade = Math.max(0, Math.min(1, (x + w) / fadeWidth, (cw - x) / fadeWidth));
            c.style.opacity = ((1 - Math.min(a, 1.3) * 0.28) * edgeFade).toFixed(2);
        });
        if (cnt)
            cnt.textContent = `${String(near + 1).padStart(2, "0")} / ${String(originalSlotCount).padStart(2, "0")}`;
    };
    const measure = () => {
        cw = stage.clientWidth || window.innerWidth;
        w = slots[0].offsetWidth;
        const minLoopWidth = cw + w;
        gap = slots.length > 1 ? slots[1].offsetLeft - slots[0].offsetLeft - slots[0].offsetWidth : 0;
        const getLoopWidth = () => slots[slots.length - 1].offsetLeft + slots[slots.length - 1].offsetWidth + gap;
        while (!showCounter && getLoopWidth() < minLoopWidth) {
            const clone = originalSlots[slots.length % originalSlotCount].cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            clone.setAttribute("inert", "");
            clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
            track.appendChild(clone);
            slots.push(clone);
        }
        while (!showCounter && slots.length > originalSlotCount) {
            const last = slots[slots.length - 1];
            const previous = slots[slots.length - 2];
            const previousLoopWidth = previous.offsetLeft + previous.offsetWidth + gap;
            if (previousLoopWidth < minLoopWidth)
                break;
            track.removeChild(last);
            slots.pop();
        }
        lefts = slots.map((c) => c.offsetLeft);
        L = lefts[lefts.length - 1] + slots[slots.length - 1].offsetWidth + gap;
        paint();
    };
    const frame = (now) => {
        if (!playing) {
            raf = 0;
            return;
        }
        if (now < scrollingUntil) {
            last = now;
            raf = window.requestAnimationFrame(frame);
            return;
        }
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const goal = drag || now < idle ? 0 : hover ? SPEED * 0.7 : SPEED; /* auto-roll resumes after manual use */
        speed += (goal - speed) * Math.min(1, dt * 4);
        t += speed * dt;
        const m = push * Math.min(1, dt * 7);
        t += m;
        push -= m;
        if (Math.abs(push) < 0.1)
            push = 0;
        paint();
        raf = window.requestAnimationFrame(frame);
    };
    stage.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse")
        hover = true; });
    stage.addEventListener("pointerleave", () => { hover = false; });
    const hold = () => { idle = performance.now() + 2500; };
    window.addEventListener("scroll", () => { scrollingUntil = performance.now() + 180; }, { passive: true });
    stage.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 1)
            return;
        drag = true;
        dragX = e.clientX;
        vel = 0;
        push = 0;
        moved = 0;
        if (e.button === 1)
            e.preventDefault();
    });
    window.addEventListener("pointermove", (e) => {
        if (!drag)
            return;
        const dx = dragX - e.clientX;
        t += dx;
        moved += Math.abs(dx);
        vel = vel * 0.6 + dx * 0.4;
        dragX = e.clientX;
        hold();
    });
    const release = () => { if (!drag)
        return; drag = false; push += vel * 14; vel = 0; hold(); };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    stage.addEventListener("scroll", () => { stage.scrollLeft = 0; });
    stage.addEventListener("dragstart", (e) => e.preventDefault());
    stage.addEventListener("click", (e) => { if (moved > 6) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
    } }, true);
    stage.addEventListener("wheel", (e) => {
        if (e.ctrlKey)
            return;
        const unit = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? stage.clientHeight : 1;
        const dx = e.deltaX * unit;
        const dy = e.deltaY * unit;
        const stageRect = stage.getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        const centerX = stageRect.left + stageRect.width / 2;
        const wheelZone = Math.min(stageRect.width * 0.2, 180);
        const overCards = e.clientX >= centerX - wheelZone &&
            e.clientX <= centerX + wheelZone &&
            e.clientY >= trackRect.top &&
            e.clientY <= trackRect.bottom;
        if (!overCards)
            return;
        if (Math.abs(dx) > Math.abs(dy) && !e.shiftKey) {
            e.preventDefault();
            push += dx;
        }
        else if (e.shiftKey && Math.abs(dy || dx) > 0) {
            e.preventDefault();
            push += dy || dx;
        }
        else if (Math.abs(dy) > 0) {
            if (wheelConsumed) {
                window.clearTimeout(wheelResetTimer);
                wheelResetTimer = window.setTimeout(() => { wheelConsumed = false; wheelDelta = 0; }, 320);
                return;
            }
            e.preventDefault();
            wheelDelta += dy;
            window.clearTimeout(wheelResetTimer);
            wheelResetTimer = window.setTimeout(() => { wheelDelta = 0; }, 320);
            if (Math.abs(wheelDelta) >= 45) {
                push += Math.sign(wheelDelta) * (w + gap);
                wheelDelta = 0;
                wheelConsumed = true;
                wheelResetTimer = window.setTimeout(() => { wheelConsumed = false; wheelDelta = 0; }, 320);
            }
        }
        else {
            return;
        }
        hold();
    }, { passive: false });
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", "Solved problems and live sorting visualization. Scroll, drag, or use the left and right arrow keys to browse.");
    stage.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft")
            return;
        e.preventDefault();
        const direction = e.key === "ArrowRight" ? 1 : -1;
        push += direction * (w + gap);
        hold();
    });
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    if (document.fonts)
        document.fonts.ready.then(measure);
    measure();
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting && !playing) {
                playing = true;
                last = performance.now();
                raf = window.requestAnimationFrame(frame);
            }
            else if (!e.isIntersecting) {
                playing = false;
                if (raf) {
                    window.cancelAnimationFrame(raf);
                    raf = 0;
                }
            }
        });
    }, { threshold: 0.1 });
    io.observe(stage);
}
autoRoll(document.getElementById("lcgrid"), "Solved");
autoRoll(document.querySelector(".skills"), "Skills", false);
autoRoll(document.querySelector(".projects"), "Projects", false);
autoRoll(document.querySelector(".credentials"), "Credentials", false);
autoRoll(document.querySelector(".socials"), "Connect", false);
/* ---------- Headings decode themselves when they scroll into view ---------- */
function initScramble() {
    const els = document.querySelectorAll("main h2, .proj h3, .building h3");
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]#%&";
    const decode = (el) => {
        el.classList.add("h-in");
        const text = el.textContent || "";
        const t0 = performance.now(), dur = 500 + text.length * 22;
        el.setAttribute("aria-label", text);
        const tick = (now) => {
            const k = Math.min(1, (now - t0) / dur), keep = Math.floor(k * text.length);
            let out = "";
            for (let i = 0; i < text.length; i++)
                out += (i < keep || text[i] === " ") ? text[i] : glyphs.charAt(Math.floor(Math.random() * glyphs.length));
            el.textContent = k < 1 ? out : text;
            if (k < 1)
                window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
    };
    if (reduceMotion || !("IntersectionObserver" in window)) {
        els.forEach((e) => e.classList.add("h-in"));
        return;
    }
    const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => { if (e.isIntersecting) {
            decode(e.target);
            obs.unobserve(e.target);
        } });
    }, { threshold: 0.6 });
    els.forEach((e) => io.observe(e));
}
initScramble();
/* ---------- Scroll progress bar ---------- */
function initProgress() {
    const bar = document.getElementById("progress");
    if (!bar)
        return;
    const update = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
}
function initScrollPerformance() {
    let stopTimer = 0;
    window.addEventListener("scroll", () => {
        document.documentElement.classList.add("is-scrolling");
        window.clearTimeout(stopTimer);
        stopTimer = window.setTimeout(() => {
            document.documentElement.classList.remove("is-scrolling");
            stopTimer = 0;
        }, 180);
    }, { passive: true });
}
function initSectionWheel() {
    let locked = false, settleTimer = 0, safetyTimer = 0, cooldownUntil = 0;
    const finishScroll = () => {
        window.clearTimeout(safetyTimer);
        safetyTimer = 0;
        settleTimer = 0;
        locked = false;
        cooldownUntil = performance.now() + 180;
    };
    window.addEventListener("scroll", () => {
        if (!locked)
            return;
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(finishScroll, 180);
    }, { passive: true });
    window.addEventListener("wheel", (e) => {
        if (window.innerWidth < 821 || e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaY) <= Math.abs(e.deltaX))
            return;
        e.preventDefault();
        const now = performance.now();
        if (locked || now < cooldownUntil)
            return;
        const stops = Array.from(document.querySelectorAll(".hero, main > section"));
        if (stops.length < 2)
            return;
        const center = window.innerHeight / 2;
        let current = 0, distance = Infinity;
        stops.forEach((stop, i) => {
            const rect = stop.getBoundingClientRect();
            const d = Math.abs(rect.top + rect.height / 2 - center);
            if (d < distance) {
                current = i;
                distance = d;
            }
        });
        const next = Math.max(0, Math.min(stops.length - 1, current + (e.deltaY > 0 ? 1 : -1)));
        if (next === current)
            return;
        const rect = stops[next].getBoundingClientRect();
        const target = Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, window.scrollY + rect.top + rect.height / 2 - center));
        if (Math.abs(target - window.scrollY) < 2)
            return;
        locked = true;
        safetyTimer = window.setTimeout(finishScroll, 1500);
        window.scrollTo({ top: target, behavior: reduceMotion ? "auto" : "smooth" });
    }, { passive: false });
}
/* ---------- 3D tilt: icons turn toward the pointer ---------- */
function initTilt() {
    if (reduceMotion)
        return;
    const targets = document.querySelectorAll(".skills li, .social, .proj, .avatar");
    targets.forEach((el) => {
        el.addEventListener("pointermove", (e) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            el.style.setProperty("--ry", `${(px * 30).toFixed(1)}deg`);
            el.style.setProperty("--rx", `${(-py * 30).toFixed(1)}deg`);
        });
        el.addEventListener("pointerleave", () => {
            el.style.setProperty("--rx", "0deg");
            el.style.setProperty("--ry", "0deg");
        });
    });
}
function hexToRgb(hex) {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}
function initBackground() {
    const canvas = document.getElementById("bg");
    if (!canvas || getComputedStyle(canvas).display === "none")
        return;
    const ctx = canvas.getContext("2d");
    if (!ctx)
        return;
    let w = 0, h = 0, frame = 0, raf = 0, running = false;
    let rgb = "36,71,245";
    let nodes = [];
    const mouse = { x: -9999, y: -9999 };
    const LINK = 130;
    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + "px";
        canvas.style.height = h + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(80, Math.round((w * h) / 22000));
        nodes = [];
        for (let i = 0; i < count; i++) {
            nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 });
        }
    };
    const draw = () => {
        if (frame++ % 60 === 0) {
            const a = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
            if (a.charAt(0) === "#")
                rgb = hexToRgb(a);
        }
        ctx.clearRect(0, 0, w, h);
        for (const n of nodes) {
            if (!reduceMotion) {
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > w)
                    n.vx *= -1;
                if (n.y < 0 || n.y > h)
                    n.vy *= -1;
                const dx = n.x - mouse.x, dy = n.y - mouse.y;
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < 120 && d > 0) {
                    n.x += (dx / d) * 0.8;
                    n.y += (dy / d) * 0.8;
                }
            }
            ctx.beginPath();
            ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb},0.45)`;
            ctx.fill();
        }
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < LINK) {
                    ctx.strokeStyle = `rgba(${rgb},${((1 - d / LINK) * 0.25).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.stroke();
                }
            }
            const mx = nodes[i].x - mouse.x, my = nodes[i].y - mouse.y;
            const md = Math.sqrt(mx * mx + my * my);
            if (md < 170) {
                ctx.strokeStyle = `rgba(${rgb},${((1 - md / 170) * 0.5).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.stroke();
            }
        }
        if (!reduceMotion && running)
            raf = window.requestAnimationFrame(draw);
        else {
            running = false;
            raf = 0;
        }
    };
    const start = () => {
        if (running || document.hidden || document.getElementById("cinematic-intro"))
            return;
        running = true;
        draw();
    };
    const stop = () => {
        running = false;
        if (raf)
            window.cancelAnimationFrame(raf);
        raf = 0;
    };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("pointerleave", () => { mouse.x = -9999; mouse.y = -9999; });
    document.addEventListener("intro:closed", start);
    document.addEventListener("visibilitychange", () => { if (document.hidden)
        stop();
    else
        start(); });
    resize();
    start();
}
initProgress();
initScrollPerformance();
initSectionWheel();
initTilt();
initBackground();
/* ---------- Hover and tap feedback: ripple, icon pop, light sweep ---------- */
function initPress() {
    const targets = document.querySelectorAll(".social, .skills li, .proj, .viz, .building");
    targets.forEach((el) => {
        el.classList.add("fx");
        const layer = document.createElement("span");
        layer.className = "rip";
        layer.setAttribute("aria-hidden", "true");
        el.insertBefore(layer, el.firstChild);
        /* Glossy neon overlay on cards: lights up on hover and on touch */
        if (el.isConnected) {
            const gloss = document.createElement("span");
            gloss.className = "gloss";
            gloss.setAttribute("aria-hidden", "true");
            el.appendChild(gloss);
            el.addEventListener("pointermove", (e) => {
                const r = el.getBoundingClientRect();
                el.style.setProperty("--mx", `${e.clientX - r.left}px`);
                el.style.setProperty("--my", `${e.clientY - r.top}px`);
            });
        }
        el.addEventListener("pointerdown", (e) => {
            const r = el.getBoundingClientRect();
            const dot = document.createElement("i");
            dot.style.left = `${e.clientX - r.left}px`;
            dot.style.top = `${e.clientY - r.top}px`;
            layer.appendChild(dot);
            window.setTimeout(() => dot.remove(), 750);
            el.classList.remove("tapped");
            void el.offsetWidth; /* restart the animation */
            el.classList.add("tapped");
            window.setTimeout(() => el.classList.remove("tapped"), 650);
        });
    });
    /* Let the tap animation play before a social link opens */
    document.querySelectorAll("a.social").forEach((link) => {
        link.addEventListener("click", (e) => {
            if (reduceMotion || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
                return;
            e.preventDefault();
            const href = link.href;
            window.setTimeout(() => { window.location.href = href; }, 280);
        });
    });
}
initPress();
/* The intro sequence and section travel now live in cosmos.ts */
/* ---------- Scroll-triggered cinematic card entrances ---------- */
function initCinematicReveals() {
    const cards = document.querySelectorAll(".proj, .social, .building, .viz");
    if (!("IntersectionObserver" in window)) {
        cards.forEach((card) => card.classList.add("in-view"));
        return;
    }
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting)
                return;
            const el = entry.target;
            el.classList.add("in-view");
            obs.unobserve(el);
        });
    }, { threshold: 0.14, rootMargin: "0px 0px -45px 0px" });
    cards.forEach((card, index) => {
        card.style.setProperty("--reveal-delay", `${(index % 3) * 110}ms`);
        observer.observe(card);
    });
}
/* ---------- Avatar reacts gently to the visitor ---------- */
function initLivingAvatar() {
    const avatar = document.querySelector(".avatar");
    if (!avatar || reduceMotion)
        return;
    avatar.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch")
            return;
        const rect = avatar.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        avatar.style.setProperty("--avatar-ry", `${(px * 7).toFixed(2)}deg`);
        avatar.style.setProperty("--avatar-rx", `${(-py * 7).toFixed(2)}deg`);
        avatar.style.setProperty("--avatar-x", `${(px * 5).toFixed(1)}px`);
        avatar.style.setProperty("--avatar-y", `${(py * 5).toFixed(1)}px`);
    });
    avatar.addEventListener("pointerleave", () => {
        avatar.style.setProperty("--avatar-rx", "0deg");
        avatar.style.setProperty("--avatar-ry", "0deg");
        avatar.style.setProperty("--avatar-x", "0px");
        avatar.style.setProperty("--avatar-y", "0px");
    });
}
initCinematicReveals();
initLivingAvatar();
/* ---------- Neon cursor ring (mouse devices only) ---------- */
function initCursor() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
        return;
    const ring = document.createElement("div");
    ring.id = "cursor";
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring);
    document.documentElement.classList.add("ring-on"); /* hides the system cursor everywhere */
    let x = 0, y = 0, cx = 0, cy = 0, seen = false, raf = 0;
    const k = reduceMotion ? 1 : 0.22;
    const loop = () => {
        cx += (x - cx) * k;
        cy += (y - cy) * k;
        ring.style.translate = `${(cx - 16).toFixed(1)}px ${(cy - 16).toFixed(1)}px`; /* property order: translate first, then scale, so the hover scale grows around the ring centre */
        if (Math.abs(x - cx) < 0.1 && Math.abs(y - cy) < 0.1) {
            cx = x;
            cy = y;
            raf = 0;
        }
        else
            raf = window.requestAnimationFrame(loop);
    };
    const move = (e) => {
        x = e.clientX;
        y = e.clientY;
        if (!seen) {
            seen = true;
            cx = x;
            cy = y;
            ring.classList.add("on");
        }
        if (!raf)
            raf = window.requestAnimationFrame(loop);
    };
    /* capture + several event types so cards, drags and native link-dragging can never strand the ring */
    ["pointermove", "mousemove", "pointerdown", "pointerup", "drag", "dragover"].forEach((n) => window.addEventListener(n, move, { capture: true, passive: true }));
    document.addEventListener("dragstart", (e) => e.preventDefault());
    document.addEventListener("pointerover", (e) => {
        const t = e.target;
        ring.classList.toggle("hot", !!(t && t.closest && t.closest("a, button, .fx")));
    });
    document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"));
    document.documentElement.addEventListener("pointerenter", () => { if (seen)
        ring.classList.add("on"); });
}
initCursor();
