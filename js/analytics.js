/**
 * Bedrock Digital — Consent-Aware GTM (GTM-T8SRWQN4), Microsoft Clarity (zuhgc7wdas),
 * UTM Attribution & Central Event Tracking
 */
(function () {
    const GTM_ID = 'GTM-T8SRWQN4';
    const CLARITY_ID = 'zuhgc7wdas';
    const PROD_HOSTS = ['www.bedrockdigital.online', 'bedrockdigital.online'];
    const CONSENT_KEY = 'bedrock_consent';
    const PII_KEYS = ['name', 'email', 'phone', 'message', 'password', 'token', 'full_url'];

    const isProd = PROD_HOSTS.includes(window.location.hostname);
    const isDebug = new URLSearchParams(window.location.search).get('debug_analytics') === '1';

    window.dataLayer = window.dataLayer || [];

    // 1. UTM Attribution (validated, no PII)
    const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    const urlParams = new URLSearchParams(window.location.search);
    const utmData = {};
    UTM_KEYS.forEach((k) => {
        const val = urlParams.get(k);
        if (val && /^[a-zA-Z0-9._-]{1,64}$/.test(val)) utmData[k] = val;
    });
    if (Object.keys(utmData).length > 0) {
        try { sessionStorage.setItem('bedrock_utm', JSON.stringify(utmData)); } catch (e) {}
    }

    // 2. Consent-Aware Loaders (load once, production-only unless debug_analytics=1)
    function loadGTM() {
        if (window.__bedrockGtmLoaded || (!isProd && !isDebug)) return;
        window.__bedrockGtmLoaded = true;
        window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
        document.head.appendChild(s);
    }

    function loadClarity() {
        if (window.__bedrockClarityLoaded || (!isProd && !isDebug)) return;
        window.__bedrockClarityLoaded = true;
        (function (c, l, a, r, i, t, y) {
            c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
            t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
            y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
        })(window, document, 'clarity', 'script', CLARITY_ID);
        if (typeof window.clarity === 'function') {
            window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
        }
    }

    function getConsent() {
        try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
    }

    function setConsent(state) {
        try { localStorage.setItem(CONSENT_KEY, state); } catch (e) {}
        if (state === 'granted') {
            loadGTM();
            loadClarity();
        } else if (typeof window.clarity === 'function') {
            window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
        }
    }

    window.bedrockConsent = {
        grant: () => setConsent('granted'),
        withdraw: () => setConsent('denied'),
        status: getConsent
    };

    if (getConsent() === 'granted') {
        loadGTM();
        loadClarity();
    }

    // 3. Central Event Tracker (snake_case, PII-stripped, deduplicated)
    const recentEvents = new Map();
    window.bedrockTrack = function (eventName, params) {
        if (!/^[a-z][a-z0-9_]*$/.test(eventName)) return;
        if (getConsent() !== 'granted' && !isDebug) return;

        const now = Date.now();
        const key = eventName + ':' + JSON.stringify(params || {});
        if (recentEvents.has(key) && now - recentEvents.get(key) < 800) return;
        recentEvents.set(key, now);

        const clean = { event: eventName, page_path: window.location.pathname };
        if (params && typeof params === 'object') {
            Object.keys(params).forEach((k) => {
                if (!PII_KEYS.includes(k.toLowerCase()) && params[k] !== undefined) {
                    clean[k] = params[k];
                }
            });
        }
        if (isDebug) console.log('[Bedrock Track]', clean);
        window.dataLayer.push(clean);
    };

    // 4. Consent Banner & Delegated Event Tracking
    document.addEventListener('DOMContentLoaded', () => {
        if (!getConsent()) {
            const banner = document.createElement('div');
            banner.id = 'bedrockConsentBanner';
            banner.setAttribute('role', 'region');
            banner.setAttribute('aria-label', 'Cookie and analytics preferences');
            banner.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:9998;background:#111;color:#fff;padding:14px 20px;border-radius:12px;border:1px solid rgba(255,255,255,0.15);display:flex;flex-wrap:wrap;align-items:center;gap:14px;max-width:min(640px,92vw);box-shadow:0 12px 32px rgba(0,0,0,0.35);font-family:Inter,sans-serif;font-size:0.88rem;';
            banner.innerHTML = `
                <span style="flex:1 1 260px;">We use optional analytics to improve our website experience.</span>
                <div style="display:flex;gap:8px;">
                    <button type="button" id="consentDecline" style="background:transparent;border:1px solid rgba(255,255,255,0.3);color:#fff;padding:6px 14px;border-radius:999px;cursor:pointer;">Decline</button>
                    <button type="button" id="consentAccept" style="background:#5D33B0;border:0;color:#fff;padding:6px 14px;border-radius:999px;cursor:pointer;">Accept</button>
                </div>
            `;
            document.body.appendChild(banner);
            document.getElementById('consentAccept').addEventListener('click', () => {
                setConsent('granted');
                banner.remove();
            });
            document.getElementById('consentDecline').addEventListener('click', () => {
                setConsent('denied');
                banner.remove();
            });
        }

        document.addEventListener('click', (e) => {
            const a = e.target.closest('a, button');
            if (!a) return;
            const href = a.getAttribute('href') || '';
            if (href.includes('wa.me/')) {
                window.bedrockTrack('click_whatsapp', { button_location: a.id === 'bedrockWhatsAppBtn' ? 'floating' : 'page' });
            } else if (href.startsWith('tel:')) {
                window.bedrockTrack('click_phone', { button_location: 'page' });
            } else if (href.startsWith('mailto:')) {
                window.bedrockTrack('click_email', { button_location: 'page' });
            } else if (href.includes('instagram.com') || href.includes('x.com') || href.includes('linkedin.com')) {
                const platform = href.includes('instagram.com') ? 'instagram' : href.includes('x.com') ? 'x' : 'linkedin';
                window.bedrockTrack('social_click', { platform });
            } else if (a.hasAttribute('data-faq-btn')) {
                window.bedrockTrack('faq_open', { question_id: a.getAttribute('aria-controls') || 'faq' });
            } else if (a.matches('.filter-btn[data-filter]')) {
                window.bedrockTrack('select_project_category', { project_category: a.getAttribute('data-filter') });
            } else if (a.hasAttribute('data-device-target')) {
                const target = a.getAttribute('data-device-target');
                window.bedrockTrack(target === 'mobile' ? 'mobile_preview_select' : 'desktop_preview_select', { preview_type: target });
            }
        });

        let formStarted = false;
        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            contactForm.addEventListener('focusin', () => {
                if (!formStarted) {
                    formStarted = true;
                    window.bedrockTrack('form_start', { form_id: 'contact-form' });
                }
            });
            contactForm.addEventListener('submit', () => {
                window.bedrockTrack('form_submit_attempt', { form_id: 'contact-form' });
            });
        }
    });
})();
