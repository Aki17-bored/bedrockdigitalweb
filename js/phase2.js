document.addEventListener('DOMContentLoaded', () => {
    // 1. Client Logo Marquee Pause Control
    const pauseBtn = document.getElementById('marqueePauseBtn');
    const marquee = document.getElementById('clientMarquee');
    if (pauseBtn && marquee) {
        pauseBtn.addEventListener('click', () => {
            const paused = marquee.classList.toggle('is-paused');
            pauseBtn.setAttribute('aria-pressed', String(paused));
            pauseBtn.textContent = paused ? 'Play' : 'Pause';
        });
    }

    // 2. Device Preview Switcher (Desktop / Mobile)
    document.querySelectorAll('[data-device-switcher]').forEach((switcher) => {
        const buttons = switcher.querySelectorAll('[data-device-target]');
        const desktopEl = switcher.querySelector('[data-device-panel="desktop"]');
        const mobileEl = switcher.querySelector('[data-device-panel="mobile"]');
        buttons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-device-target');
                buttons.forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                if (desktopEl) desktopEl.style.display = target === 'desktop' ? 'block' : 'none';
                if (mobileEl) mobileEl.style.display = target === 'mobile' ? 'block' : 'none';
            });
        });
    });

    // 3. Integrated Video Modal
    let lastTrigger = null;
    let modal = document.getElementById('bedrockVideoModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bedrockVideoModal';
        modal.className = 'video-modal-backdrop';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'videoModalTitle');
        modal.innerHTML = `
            <div class="video-modal-dialog">
                <div class="video-modal-header">
                    <h3 id="videoModalTitle" style="margin:0;font-family:Oswald,sans-serif;font-size:1.1rem;">Video Preview</h3>
                    <div style="display:flex;gap:10px;align-items:center;">
                        <a id="videoModalExternal" href="#" target="_blank" rel="noopener noreferrer" style="color:#d4d4d8;font-size:0.85rem;text-decoration:underline;">Open in Drive</a>
                        <button type="button" class="video-modal-close" id="videoModalClose" aria-label="Close video">Close (Esc)</button>
                    </div>
                </div>
                <div class="video-modal-body" id="videoModalBody"></div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const closeBtn = modal.querySelector('#videoModalClose');
    const modalBody = modal.querySelector('#videoModalBody');
    const modalTitle = modal.querySelector('#videoModalTitle');
    const modalExt = modal.querySelector('#videoModalExternal');

    function closeVideoModal() {
        modal.classList.remove('is-open');
        modalBody.innerHTML = '';
        document.body.style.overflow = '';
        if (lastTrigger) lastTrigger.focus();
    }

    if (closeBtn) closeBtn.addEventListener('click', closeVideoModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeVideoModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            closeVideoModal();
        }
    });

    document.querySelectorAll('.video-play-btn[href*="drive.google.com"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const href = btn.getAttribute('href');
            const fileMatch = href.match(/\/file\/d\/([^/]+)/);
            if (!fileMatch) return; // Folder links open normally in new tab as fallback
            e.preventDefault();
            lastTrigger = btn;
            modalTitle.textContent = btn.getAttribute('aria-label') || 'Video Preview';
            modalExt.href = href;
            modalBody.innerHTML = `<iframe src="https://drive.google.com/file/d/${fileMatch[1]}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
            modal.classList.add('is-open');
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        });
    });

    // 4. Shareable URL Filter Sync on Work Page
    const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
    if (filterButtons.length > 0) {
        const params = new URLSearchParams(window.location.search);
        const initialFilter = params.get('filter');
        if (initialFilter) {
            const targetBtn = Array.from(filterButtons).find((b) => b.getAttribute('data-filter') === initialFilter);
            if (targetBtn) targetBtn.click();
        }
        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const val = btn.getAttribute('data-filter');
                const url = new URL(window.location.href);
                if (val === 'all') {
                    url.searchParams.delete('filter');
                } else {
                    url.searchParams.set('filter', val);
                }
                window.history.replaceState({}, '', url.toString());
            });
        });
    }

    // 5. Floating WhatsApp Button (Bottom-Left, avoids Bedrock Assistant at Bottom-Right)
    if (!document.getElementById('bedrockWhatsAppBtn')) {
        const path = window.location.pathname;
        let waMsg = 'Hi Bedrock Digital, I came across your website and would like to discuss a project.';
        const serviceMap = {
            'website-development': 'Hi Bedrock Digital, I am interested in developing a website for my business. Can we discuss the requirements?',
            'mobile-app-development': 'Hi Bedrock Digital, I would like to discuss a mobile application development project.',
            'ai-automation': 'Hi Bedrock Digital, I am interested in automating a business process. Can we discuss possible solutions?',
            'ai-video-production': 'Hi Bedrock Digital, I would like to discuss an AI video production requirement.',
            'graphic-design-branding': 'Hi Bedrock Digital, I am looking for graphic design or branding services.',
            'video-production': 'Hi Bedrock Digital, I would like to discuss a video production or editing project.',
            'digital-marketing': 'Hi Bedrock Digital, I am interested in digital marketing services for my business.'
        };
        Object.keys(serviceMap).forEach((slug) => {
            if (path.includes('/services/' + slug)) waMsg = serviceMap[slug];
        });
        if (path.includes('/work/')) {
            const h1 = document.querySelector('h1');
            if (h1 && h1.textContent.trim()) {
                waMsg = `Hi Bedrock Digital, I explored your ${h1.textContent.trim()} project and would like to discuss something similar.`;
            }
        }
        const waBtn = document.createElement('a');
        waBtn.id = 'bedrockWhatsAppBtn';
        waBtn.className = 'floating-wa-btn';
        waBtn.href = `https://wa.me/917400274288?text=${encodeURIComponent(waMsg)}`;
        waBtn.target = '_blank';
        waBtn.rel = 'noopener noreferrer';
        waBtn.setAttribute('aria-label', 'Chat on WhatsApp');
        waBtn.innerHTML = '<i class="ri-whatsapp-line" aria-hidden="true"></i>';
        document.body.appendChild(waBtn);
    }

    // 6. Accessible FAQ Accordion
    document.querySelectorAll('[data-faq-btn]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const expanded = btn.getAttribute('aria-expanded') === 'true';
            const panelId = btn.getAttribute('aria-controls');
            const panel = panelId ? document.getElementById(panelId) : null;
            btn.setAttribute('aria-expanded', String(!expanded));
            if (panel) panel.hidden = expanded;
        });
    });

    // 7. Service-Specific Enquiry Routing (/contact?service=...&project=...)
    const serviceSelect = document.getElementById('contact-service');
    const msgField = document.getElementById('contact-message');
    if (serviceSelect) {
        const params = new URLSearchParams(window.location.search);
        const svc = params.get('service');
        const proj = params.get('project');
        if (svc && Array.from(serviceSelect.options).some((o) => o.value === svc)) {
            serviceSelect.value = svc;
        }
        if (proj && msgField && !msgField.value.trim() && /^[a-zA-Z0-9\s\-&]{1,60}$/.test(proj)) {
            msgField.value = `Project reference: ${proj}\n`;
        }
    }
});

// 8. Client Feedback (Production renders ONLY isSample === false && approvedForPublication === true)
document.addEventListener('DOMContentLoaded', () => {
    const section = document.getElementById('testimonials');
    const grid = document.getElementById('testimonialsGrid');
    if (!section || !grid || !Array.isArray(window.BEDROCK_TESTIMONIALS)) return;

    const approved = window.BEDROCK_TESTIMONIALS
        .filter((t) => t.isSample === false && t.approvedForPublication === true)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    if (approved.length === 0) {
        section.hidden = true;
        return;
    }

    grid.innerHTML = approved.map((t) => `
        <article class="testimonial-card" style="border:1px solid rgba(0,0,0,0.1);border-radius:16px;padding:28px;background:#fff;">
            <p style="font-family:Inter,sans-serif;font-size:1rem;line-height:1.65;color:#222;margin:0 0 18px;">${t.testimonial}</p>
            <div>
                <strong style="font-family:Oswald,sans-serif;font-size:1rem;color:#111;">${t.clientName}</strong>
                ${t.designation || t.companyName ? `<div style="font-family:Inter,sans-serif;font-size:0.85rem;color:#555;">${[t.designation, t.companyName].filter(Boolean).join(' — ')}</div>` : ''}
            </div>
        </article>
    `).join('');
    section.hidden = false;
});
