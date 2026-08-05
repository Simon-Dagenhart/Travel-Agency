document.addEventListener('DOMContentLoaded', function () {
    // Burger menu. The bar itself only holds the burger and the brand —
    // links, language toggle and CTA all live in the drop-down panel.
    var nav = document.querySelector('.site-nav');
    var navToggle = document.getElementById('navToggle');

    if (nav && navToggle) {
        var setMenu = function (open) {
            nav.classList.toggle('is-open', open);
            navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        };

        navToggle.addEventListener('click', function (event) {
            event.stopPropagation();
            setMenu(!nav.classList.contains('is-open'));
        });

        // Click anywhere outside the nav closes it. The language toggle
        // lives inside the panel, so switching language keeps it open.
        document.addEventListener('click', function (event) {
            if (nav.classList.contains('is-open') && !nav.contains(event.target)) {
                setMenu(false);
            }
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && nav.classList.contains('is-open')) {
                setMenu(false);
                navToggle.focus();
            }
        });

        nav.querySelectorAll('.nav-panel a').forEach(function (link) {
            link.addEventListener('click', function () { setMenu(false); });
        });
    }

    // Language toggle (Arabic/English). Every translatable element carries
    // a data-ar="..." attribute holding its Arabic text right next to the
    // English text already in the HTML — applyLang() swaps between them
    // and caches the original English on first switch so it can restore it.
    // Elements with nested tags use data-ar-html instead, swapping innerHTML.
    var langToggle = document.getElementById('langToggle');
    if (langToggle) {
        var applyLang = function (lang) {
            document.documentElement.lang = lang === 'ar' ? 'ar' : 'en';
            document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

            document.querySelectorAll('[data-ar]').forEach(function (el) {
                if (el.dataset.en === undefined) el.dataset.en = el.textContent;
                el.textContent = lang === 'ar' ? el.dataset.ar : el.dataset.en;
            });
            document.querySelectorAll('[data-ar-html]').forEach(function (el) {
                if (el.dataset.enHtml === undefined) el.dataset.enHtml = el.innerHTML;
                el.innerHTML = lang === 'ar' ? el.dataset.arHtml : el.dataset.enHtml;
            });
            document.querySelectorAll('[data-ar-aria-label]').forEach(function (el) {
                if (el.dataset.enAriaLabel === undefined) {
                    el.dataset.enAriaLabel = el.getAttribute('aria-label') || '';
                }
                el.setAttribute('aria-label', lang === 'ar' ? el.dataset.arAriaLabel : el.dataset.enAriaLabel);
            });

            langToggle.textContent = lang === 'ar' ? 'English' : 'العربية';
            localStorage.setItem('amoro-lang', lang);
        };

        applyLang(localStorage.getItem('amoro-lang') || 'ar');

        langToggle.addEventListener('click', function () {
            var current = document.documentElement.lang === 'ar' ? 'ar' : 'en';
            applyLang(current === 'ar' ? 'en' : 'ar');
        });
    }

    // Count-up for the experience stats. Each .stat-num (e.g. "12+", "8,500+",
    // "4.9/5") is parsed into a target number plus its surrounding text, then
    // animated from zero the first time the strip scrolls into view.
    var nums = document.querySelectorAll('.stat-num');
    if (nums.length) {
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        var parse = function (el) {
            var raw = el.textContent.trim();
            var m = raw.match(/[\d,]+(?:\.\d+)?/);         // first number in the string
            if (!m) return null;
            var numStr = m[0];
            return {
                el: el,
                target: parseFloat(numStr.replace(/,/g, '')),
                decimals: (numStr.split('.')[1] || '').length,
                comma: numStr.indexOf(',') !== -1,
                prefix: raw.slice(0, m.index),
                suffix: raw.slice(m.index + numStr.length)
            };
        };

        var format = function (info, value) {
            var body;
            if (info.decimals > 0) {
                body = value.toFixed(info.decimals);
            } else {
                var n = Math.round(value);
                body = info.comma ? n.toLocaleString('en-US') : String(n);
            }
            return info.prefix + body + info.suffix;
        };

        var items = [];
        nums.forEach(function (el) { var p = parse(el); if (p) items.push(p); });

        if (reduce || !('IntersectionObserver' in window)) {
            // Leave the final values already present in the HTML.
        } else {
            var run = function (info) {
                var duration = 1400;
                var start = null;
                var tick = function (now) {
                    if (start === null) start = now;
                    var t = Math.min(1, (now - start) / duration);
                    var eased = 1 - Math.pow(1 - t, 3);         // easeOutCubic
                    info.el.textContent = format(info, info.target * eased);
                    if (t < 1) requestAnimationFrame(tick);
                    else info.el.textContent = format(info, info.target);
                };
                requestAnimationFrame(tick);
            };

            items.forEach(function (info) { info.el.textContent = format(info, 0); });

            var strip = document.querySelector('.stat-strip') || document.querySelector('.stats-wrap');
            var seen = false;
            var obs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting && !seen) {
                        seen = true;
                        items.forEach(run);
                        obs.disconnect();
                    }
                });
            }, { threshold: 0.35 });

            if (strip) obs.observe(strip);
            else items.forEach(run);
        }
    }
});
