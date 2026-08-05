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
});
