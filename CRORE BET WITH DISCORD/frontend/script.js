document.addEventListener('DOMContentLoaded', () => {
    console.log("🚀 CROREBET APP Loaded");

    const segBtns = document.querySelectorAll('.seg-btn');
    const slider = document.getElementById('slider');
    const formCards = document.querySelectorAll('.form-card');
    const navBtns = document.querySelectorAll('.nav-btn');
    const submitBtns = document.querySelectorAll('.submit-btn');
    const successModal = document.getElementById('successModal');
    const closeSuccess = document.getElementById('closeSuccess');
    const historyList = document.getElementById('historyList');
    const pages = document.querySelectorAll('.page');

    // --- 1. PAGE NAVIGATION (Home <-> Mailbox) ---
    function navigateTo(pageId) {
        navBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.page === pageId));
        pages.forEach(page => {
            if (page.id === pageId) {
                page.classList.add('active');
                page.classList.remove('hidden-left');
                if (pageId === 'mailboxPage') renderHistory();
            } else {
                page.classList.remove('active');
                page.classList.add('hidden-left');
            }
        });
    }
    navBtns.forEach(btn => btn.addEventListener('click', () => navigateTo(btn.dataset.page)));

    // --- 2. TAB SWITCHING (Deposit / Withdrawal) ---
    function activateTab(index) {
        segBtns.forEach((btn, i) => btn.classList.toggle('active', i === index));
        slider.style.transform = index === 0 ? 'translateX(0)' : 'translateX(100%)';
        
        formCards.forEach((card, i) => {
            card.classList.toggle('active', i === index);
            if (i === index) setTimeout(() => validateForm(card), 50);
        });
    }
    segBtns.forEach((btn, i) => btn.addEventListener('click', () => activateTab(i)));

    // --- 3. FORM VALIDATION ---
    function validateForm(card) {
        const btn = card.querySelector('.submit-btn');
        const inputs = card.querySelectorAll('input');
        btn.disabled = ![...inputs].every(inp => inp.value.trim() !== '');
    }
    document.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('input', () => validateForm(inp.closest('.form-card')));
    });
    formCards.forEach(card => validateForm(card));

    // --- 4. SUBMIT & BACKEND ---
    submitBtns.forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const card = btn.closest('.form-card');
            const inputs = card.querySelectorAll('input');
            
            const data = {};
            inputs.forEach(inp => data[inp.name] = inp.value.trim());
            data.type = card.id === 'depositForm' ? 'DEPOSIT PROBLEM' : 'WITHDRAWAL PROBLEM';
            data.timestamp = new Date().toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });

            btn.classList.add('loading');
            btn.disabled = true;

            try {
                const res = await fetch('https://crore-bet-with-discord.onrender.com/send', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data), timeout: 8000
                });

                if (res.ok) {
                    saveToHistory(data);
                    inputs.forEach(inp => inp.value = '');
                    validateForm(card);
                    successModal.classList.add('show');
                } else throw new Error(`Server ${res.status}`);
            } catch (err) {
                console.error("❌ Error:", err);
                alert('⚠️ Backend connect nahi hai. Please run `python app.py`');
            } finally {
                btn.classList.remove('loading');
            }
        });
    });

    // --- 5. MODAL & HISTORY ---
    closeSuccess.addEventListener('click', () => successModal.classList.remove('show'));
    successModal.addEventListener('click', e => { if (e.target === successModal) successModal.classList.remove('show'); });

    function saveToHistory(item) {
        try {
            const h = JSON.parse(localStorage.getItem('CROREBET_HISTORY') || '[]');
            h.push(item);
            localStorage.setItem('CROREBET_HISTORY', JSON.stringify(h));
        } catch (e) { console.warn("Storage fail", e); }
    }

    function renderHistory() {
        historyList.innerHTML = '';
        try {
            const h = JSON.parse(localStorage.getItem('CROREBET_HISTORY') || '[]');
            if (!h.length) {
                historyList.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>No requests found yet.</div>`;
                return;
            }
            h.slice().reverse().forEach(item => {
                const el = document.createElement('div');
                el.className = 'history-item';
                el.innerHTML = `
                    <strong>${item.type} | ₹${item.amount}</strong>
                    <div class="history-meta">
                        <span><svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>${item.email}</span>
                        <span><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>${item.mobile}</span>
                        <span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>${item.timestamp}</span>
                        <span><svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>${item.utr || item.reference || 'N/A'}</span>
                    </div>`;
                historyList.appendChild(el);
            });
        } catch (e) { console.error("History error", e); }
    }
});
