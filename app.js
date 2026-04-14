// ====================== SIMPLE AUTH CHECK ======================
window.checkAuth = function() {
    const token = localStorage.getItem("token");
    const isAuthPage = window.location.href.includes("login.html") || 
                       window.location.href.includes("register.html") || 
                       window.location.href.includes("index.html");

    if (isAuthPage) {
        return !!token; // Returns true if token exists, but doesn't redirect
    }

    if (!token) {
        alert("Please login first");
        window.location.href = "login.html";
        return false;
    }
    return true;
};

window.logout = function() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.clear(); // Clear everything for a clean state
        window.location.href = "login.html";
    }
};

// Global Connection Helper
window.getApiRoot = function() {
    return window.location.port === "5000" ? "" : "https://inboxflow-ai-backend-pp7j.onrender.com";
};
// -------------------------------------------------------------------------
// Global Core Functions (Available early for all pages)
// -------------------------------------------------------------------------
window.logActivity = function(type, title, status, subject = '', body = '') {
    let history = JSON.parse(localStorage.getItem('userHistory') || '[]');
    const event = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        type: type, // 'single', 'bulk'
        title: title,
        status: status, // 'Sent', 'Failed', 'Success'
        subject: subject,
        body: body
    };
    history.unshift(event);
    localStorage.setItem('userHistory', JSON.stringify(history.slice(0, 100)));
};

window.renderHistory = function(search = '', filter = 'all') {
    const tableBody = document.getElementById('historyTableBody');
    if (!tableBody) return;

    let history = JSON.parse(localStorage.getItem('userHistory') || '[]');
    
    // Seed mock data if empty
    if (history.length === 0) {
        history = [
            { id: 1, date: new Date().toLocaleString(), type: 'single', title: 'Email to: alex@gmail.com', status: 'Sent', subject: 'Follow up', body: 'Hi Alex, just checking in on the proposal I sent yesterday.' },
            { id: 2, date: new Date().toLocaleString(), type: 'single', title: 'Email to: sarah@outlook.com', status: 'Sent', subject: 'Contract Draft', body: 'Hey Sarah, please find the latest draft attached for your review.' }
        ];
        localStorage.setItem('userHistory', JSON.stringify(history));
    }

    // Filter logic
    let filtered = history.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === 'all' || item.type === filter;
        return matchesSearch && matchesFilter;
    });

    if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 60px; color: var(--text-secondary);">
            <i class="ph ph-ghost" style="font-size: 3rem; margin-bottom: 16px; opacity: 0.3; display: block;"></i>
            No activity found matching your criteria.
        </td></tr>`;
        return;
    }

    tableBody.innerHTML = filtered.map(item => {
        let statusClass = 'sent';
        if (item.status === 'Failed') statusClass = 'failed';
        if (item.type === 'bulk') statusClass = 'bulk';

        return `
            <tr class="clickable-row" data-id="${item.id}" style="cursor: pointer; transition: background 0.2s;">
                <td style="font-size: 0.85rem; color: var(--text-secondary);">${item.date}</td>
                <td style="font-weight: 500;">${item.title}</td>
                <td><span class="type-pill">${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</span></td>
                <td style="text-align: right;"><span class="status-tag ${statusClass}">${item.status}</span></td>
            </tr>
        `;
    }).join('');

    // Attach Row Clicks
    const rows = tableBody.querySelectorAll('.clickable-row');
    rows.forEach(row => {
        row.onclick = () => {
            const id = row.getAttribute('data-id');
            showHistoryDetails(id);
        };
    });
};

window.showHistoryDetails = function(id) {
    const history = JSON.parse(localStorage.getItem('userHistory') || '[]');
    const item = history.find(i => String(i.id) === String(id));
    if(!item) return;

    const modal = document.getElementById('historyDetailModal');
    if(!modal) return;

    const recipient = item.title.replace('Email to:', '').trim();
    document.getElementById('modalTo').innerText = recipient;
    document.getElementById('modalSubject').innerText = item.subject || 'No Subject';
    document.getElementById('modalBody').innerText = item.body || 'No content available for this record.';
    document.getElementById('modalDate').innerText = item.date;
    
    const statusTag = document.getElementById('modalStatus');
    statusTag.innerText = item.status;
    statusTag.className = `status-tag ${item.status === 'Sent' ? 'sent' : 'failed'}`;

    modal.classList.add('show');
};

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 0. Splash Screen Logic
    // -------------------------------------------------------------------------
    const splashScreen = document.getElementById('splashScreen');
    if (splashScreen) {
        // Only show once per session
        if (!sessionStorage.getItem('splashShown')) {
            document.body.classList.add('no-scroll');
            setTimeout(() => {
                splashScreen.classList.add('fade-out');
                setTimeout(() => {
                    document.body.classList.remove('no-scroll');
                    splashScreen.remove();
                    sessionStorage.setItem('splashShown', 'true');
                }, 400); // Faster cleanup (0.4s)
            }, 1000); // Show splash for only 1s
        } else {
            // Already seen, remove immediately
            splashScreen.remove();
        }
    }

    // --- Micro-animations for buttons & links ---
    document.querySelectorAll('.btn, .nav-link').forEach(el => {
        el.addEventListener('mousedown', () => el.style.transform = 'scale(0.96)');
        el.addEventListener('mouseup', () => el.style.transform = '');
        el.addEventListener('mouseleave', () => el.style.transform = '');
    });
    // -------------------------------------------------------------------------
    // 0. Initial Setup & Stats Animation
    // -------------------------------------------------------------------------
    function animateStats() {
        const speed = 200;

        document.querySelectorAll('.counter').forEach(counter => {
            const target = +counter.getAttribute('data-target');
            if(!target) return;
            let count = 0;
            const inc = target / speed;
            const update = () => {
                if (count < target) {
                    count += inc;
                    counter.innerText = Math.ceil(count).toLocaleString();
                    setTimeout(update, 1);
                } else {
                    counter.innerText = target.toLocaleString();
                }
            };
            update();
        });

        document.querySelectorAll('.counter-decimal-pct').forEach(counter => {
            const target = parseFloat(counter.getAttribute('data-target'));
            if(!target) return;
            let count = 0;
            const inc = target / speed;
            const update = () => {
                if (count < target) {
                    count += inc;
                    counter.innerText = count.toFixed(1) + '%';
                    setTimeout(update, 1);
                } else {
                    counter.innerText = target.toFixed(1) + '%';
                }
            };
            update();
        });
    }

    function updateDailyStats() {
        const sentToday = parseInt(localStorage.getItem('sentToday') || '0');
        const capDisplay = document.getElementById('dailyCapacityDisplay');
        if (capDisplay) capDisplay.innerText = `${sentToday} / 200`;
    }

    animateStats();
    updateDailyStats();
    // -------------------------------------------------------------------------
    // 0.1 Account System Logic (Unified Free Model)
    // -------------------------------------------------------------------------
    const UNIVERSAL_ACCOUNT_LIMIT = 4;

    function deductCredits(amount) {
        // Daily Capacity Tracking (Simulated SaaS Limit)
        const DAILY_CAPACITY = 200;
        let sentToday = parseInt(localStorage.getItem('sentToday') || '0');
        const lastReset = localStorage.getItem('lastResetDate');
        const today = new Date().toDateString();

        if (lastReset !== today) {
            sentToday = 0;
            localStorage.setItem('lastResetDate', today);
        }

        if (sentToday + amount <= DAILY_CAPACITY) {
            sentToday += amount;
            localStorage.setItem('sentToday', sentToday);
            // Broadcast update if dashboard exists
            const capDisplay = document.getElementById('dailyCapacityDisplay');
            if (capDisplay) capDisplay.innerText = `${sentToday} / ${DAILY_CAPACITY}`;
            return true;
        }
        return false;
    }

    // Global Upgrade Function (Deprecated)
    window.upgradePlan = function(planName) {
        showToast(`This feature is now included for everyone!`, "info");
    };
    // Modal Close logic for History Detail
    const closeHist = document.getElementById('closeHistoryModal');
    const closeBtnHist = document.getElementById('closeModalBtn');
    const histOverlay = document.getElementById('historyDetailModal');
    
    if(closeHist) closeHist.onclick = () => histOverlay.classList.remove('show');
    if(closeBtnHist) closeBtnHist.onclick = () => histOverlay.classList.remove('show');
    if(histOverlay) {
        histOverlay.onclick = (e) => {
            if(e.target === histOverlay) histOverlay.classList.remove('show');
        };
    }

    // -------------------------------------------------------------------------
    // 0.5 Recipient Suggestions Logic
    // -------------------------------------------------------------------------
    function initRecipientSuggestions() {
        const input = document.getElementById('recipientEmailAddr');
        const dropdown = document.getElementById('emailSuggestions');
        if (!input || !dropdown) return;

        input.addEventListener('input', () => {
            const val = input.value.trim().toLowerCase();
            if (val.length < 1) {
                dropdown.classList.add('hidden');
                return;
            }

            // Get unique recipients from history
            const history = JSON.parse(localStorage.getItem('userHistory') || '[]');
            const recipients = [...new Set(history
                .filter(item => item.type === 'single' && item.title.includes('Email to:'))
                .map(item => item.title.replace('Email to: ', '').trim())
            )];

            // Filter
            const matches = recipients.filter(r => r.toLowerCase().includes(val));

            if (matches.length > 0) {
                dropdown.innerHTML = matches.map(m => `
                    <div class="suggestion-item" data-value="${m}">
                        <i class="ph ph-user"></i> ${m}
                    </div>
                `).join('');
                dropdown.classList.remove('hidden');

                // Handle clicks
                dropdown.querySelectorAll('.suggestion-item').forEach(item => {
                    item.addEventListener('click', () => {
                        input.value = item.getAttribute('data-value');
                        dropdown.classList.add('hidden');
                        
                        // Manually trigger service detection
                        input.dispatchEvent(new Event('input'));
                        
                        // Move to subject field
                        const subj = document.getElementById('mailSubjectField');
                        if (subj) subj.focus();
                    });
                });
            } else {
                dropdown.classList.add('hidden');
            }
        });

        // Hide dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.add('hidden');
            }
        });
    }

    // -------------------------------------------------------------------------
    // 0.6 Connected Accounts (Gmail/Outlook) Management
    // -------------------------------------------------------------------------
    function initConnectedAccounts() {
        let accounts = JSON.parse(localStorage.getItem('connectedAccounts') || '[]');
        const profileEmail = localStorage.getItem('profileEmail');

        // Always ensure the current profile email is in the list
        if (profileEmail && !accounts.find(a => a.email === profileEmail)) {
            // If empty, just seed it. If not, add as primary.
            const primaryAcc = { id: Date.now(), email: profileEmail, provider: 'gmail', label: 'primary', status: 'connected' };
            if (accounts.length === 0) {
                accounts = [primaryAcc];
            } else {
                // If there's already a primary, demote it and add new primary
                accounts.forEach(a => { if(a.label === 'primary') a.label = 'secondary'; });
                accounts.unshift(primaryAcc);
            }
            localStorage.setItem('connectedAccounts', JSON.stringify(accounts));
        } else if (accounts.length === 0) {
            // Absolute fallback for dev
            const fallbackEmail = profileEmail || 'jane.doe@example.com';
            accounts.push({ id: Date.now(), email: fallbackEmail, provider: 'gmail', label: 'primary', status: 'connected' });
            localStorage.setItem('connectedAccounts', JSON.stringify(accounts));
        }

        renderConnectedAccounts();
        updateRotationInfo();
    }

    function renderConnectedAccounts() {
        const list = document.getElementById('connectedAccountsList');
        const limitDisplay = document.getElementById('accountLimitDisplay');
        if (!list) return;

        const accounts = JSON.parse(localStorage.getItem('connectedAccounts') || '[]');
        const limit = UNIVERSAL_ACCOUNT_LIMIT;

        if (limitDisplay) {
            limitDisplay.innerText = `${accounts.length} / ${limit} Accounts`;
        }

        list.innerHTML = accounts.map(acc => {
            const isPrimary = acc.label === 'primary';
            return `
                <div class="glass-card" style="padding: 16px; border: 1px solid ${isPrimary ? 'var(--accent-gold)' : 'var(--border-glass)'}; display: flex; align-items: center; gap: 12px; position: relative; ${isPrimary ? 'box-shadow: 0 0 15px rgba(244,199,83,0.1);' : ''}">
                    <div style="width: 40px; height: 40px; border-radius: 8px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
                        <i class="ph-bold ${acc.provider === 'gmail' ? 'ph-google-logo' : 'ph-microsoft-outlook-logo'}" 
                           style="color: ${acc.provider === 'gmail' ? '#ea4335' : '#0078d4'};"></i>
                    </div>
                    <div style="flex: 1; min-width: 0;">
                        <div style="font-weight: 600; font-size: 0.9rem; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; display: flex; align-items: center; gap: 6px;">
                            ${acc.email}
                            ${isPrimary ? '<span style="font-size: 0.6rem; padding: 1px 6px; background: var(--accent-gold); color: black; border-radius: 100px; font-weight: 800; text-transform: uppercase;">Primary</span>' : '<span style="font-size: 0.6rem; padding: 1px 6px; background: rgba(16, 185, 129, 0.2); color: var(--accent-green); border-radius: 100px; font-weight: 800; text-transform: uppercase;">Connected</span>'}
                        </div>
                        <div style="font-size: 0.75rem; color: var(--text-secondary); text-transform: capitalize;">Verified ${acc.provider} session</div>
                    </div>
                    ${!isPrimary ? `
                    <button class="btn-icon delete-acc" data-id="${acc.id}" style="color: var(--accent-red); opacity: 0.6; transition: 0.2s;">
                        <i class="ph ph-trash"></i>
                    </button>
                    ` : ''}
                </div>
            `;
        }).join('');

        // Delete events
        list.querySelectorAll('.delete-acc').forEach(btn => {
            btn.onclick = () => {
                const id = parseInt(btn.getAttribute('data-id'));
                let accs = JSON.parse(localStorage.getItem('connectedAccounts'));
                if (accs.length <= 1) {
                    showToast("At least one account must be connected.", "error");
                    return;
                }
                accs = accs.filter(a => a.id !== id);
                localStorage.setItem('connectedAccounts', JSON.stringify(accs));
                renderConnectedAccounts();
                updateRotationInfo();
                updateAccountSelectors();
                showToast("Account removed successfully", "success");
            };
        });
    }

    function showOAuthPopup(provider) {
        // Create full overlay
        const overlay = document.createElement('div');
        overlay.id = 'oauthOverlay';
        overlay.style = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.8); backdrop-filter: blur(5px);
            z-index: 9999; display: flex; align-items: center; justify-content: center;
        `;
        
        const cardWidth = window.innerWidth < 500 ? '90%' : '440px';
        overlay.innerHTML = `
            <div class="glass-card" style="width: ${cardWidth}; padding: 40px; text-align: center; border: 1px solid var(--border-glass); animation: splashScaleUp 0.3s ease-out; position: relative;">
                <div style="margin-bottom: 24px;">
                    <i class="ph-bold ${provider === 'gmail' ? 'ph-google-logo' : 'ph-microsoft-outlook-logo'}" 
                       style="font-size: 3rem; color: ${provider === 'gmail' ? '#ea4335' : '#0078d4'};"></i>
                </div>
                <h3 style="font-size: 1.5rem; margin-bottom: 8px;">Connect ${provider === 'gmail' ? 'Google' : 'Microsoft'} Account</h3>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 24px;">
                    InboxFlow AI is requesting secure access to your inbox.
                </p>
                <div style="display: flex; flex-direction: column; gap: 16px; text-align: left; margin-bottom: 24px;">
                    <div class="form-group">
                        <label style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block; text-transform: uppercase; letter-spacing: 0.5px;">Email Address</label>
                        <input type="email" id="oauthEmail" class="form-input" placeholder="you@domain.com">
                    </div>
                    <div class="form-group">
                        <label style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block; text-transform: uppercase; letter-spacing: 0.5px;">${provider === 'gmail' ? 'Google App Password' : 'Microsoft App Password'}</label>
                        <input type="password" id="oauthPassword" class="form-input" placeholder="16-character code">
                        <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 8px;">
                            Requires a <a href="${provider === 'gmail' ? 'https://support.google.com/accounts/answer/185833' : 'https://mysignins.microsoft.com/security-info'}" target="_blank" style="color:var(--accent-blue);">${provider === 'gmail' ? 'Google App Password' : 'Microsoft App Password'}</a>.
                        </div>
                    </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 10px;">
                    <button id="authConfirmBtn" class="btn btn-primary btn-large" style="width: 100%;">Connect Securely</button>
                    <button id="authCancelBtn" class="btn btn-secondary" style="border: none; width: 100%;">Cancel</button>
                </div>
            </div>
        `;

        
        document.body.appendChild(overlay);
        
        const confirmBtn = document.getElementById('authConfirmBtn');
        const cancelBtn = document.getElementById('authCancelBtn');
        const emailInput = document.getElementById('oauthEmail');
        
        cancelBtn.onclick = () => overlay.remove();
        confirmBtn.onclick = async () => {
            const email = emailInput.value.trim().toLowerCase();
            const password = document.getElementById('oauthPassword').value.trim();

            if(!email || !email.includes('@')) {
                showToast("Please enter a valid email.", "error");
                return;
            }
            if(!password) {
                showToast("Please enter your App Password.", "error");
                return;
            }

            confirmBtn.disabled = true;
            confirmBtn.innerHTML = `<i class="ph-bold ph-circle-notch animate-spin"></i> Authenticating...`;
            
            try {
                const token = localStorage.getItem('token');
                const apiRoot = window.getApiRoot();
                const res = await fetch(`${apiRoot}/api/auth/link-account`, {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({ email, password, provider })
                });

                if (res.ok) {
                    const data = await res.json();
                    let accounts = JSON.parse(localStorage.getItem('connectedAccounts') || '[]');
                    accounts.push(data.linkedAccount);
                    localStorage.setItem('connectedAccounts', JSON.stringify(accounts));
                    
                    overlay.remove();
                    renderConnectedAccounts();
                    updateAccountSelectors();
                    updateRotationInfo();
                    showToast(`${provider} account linked!`, "success");
                } else {
                    const errorData = await res.json();
                    showToast(errorData.message || "Failed to link account", "error");
                    confirmBtn.disabled = false;
                    confirmBtn.innerHTML = `Connect Securely`;
                }
            } catch (err) {
                showToast("Connection failed", "error");
                confirmBtn.disabled = false;
                confirmBtn.innerHTML = `Connect Securely`;
            }
        };
    }

    window.promptAccountLinking = function() {
        // Create selection overlay
        const overlay = document.createElement('div');
        overlay.id = 'providerSelectOverlay';
        overlay.style = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.85); backdrop-filter: blur(8px);
            z-index: 9999; display: flex; align-items: center; justify-content: center;
        `;
        
        overlay.innerHTML = `
            <div class="glass-card" style="width: 400px; padding: 32px; text-align: center; border: 1px solid var(--border-glass);">
                <h3 style="margin-bottom: 8px;">Select Provider</h3>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 24px;">Choose your email service provider</p>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
                    <div class="provider-option" id="selectGmail" style="padding: 20px; border: 1px solid var(--border-glass); border-radius: 12px; cursor: pointer; transition: 0.2s;">
                        <i class="ph-bold ph-google-logo" style="font-size: 2rem; color: #ea4335; margin-bottom: 10px; display: block;"></i>
                        <span style="font-weight: 600;">Gmail</span>
                    </div>
                    <div class="provider-option" id="selectOutlook" style="padding: 20px; border: 1px solid var(--border-glass); border-radius: 12px; cursor: pointer; transition: 0.2s;">
                        <i class="ph-bold ph-microsoft-outlook-logo" style="font-size: 2rem; color: #0078d4; margin-bottom: 10px; display: block;"></i>
                        <span style="font-weight: 600;">Outlook</span>
                    </div>
                </div>
                
                <button id="cancelProviderBtn" class="btn btn-secondary w-full" style="width: 100%;">Cancel</button>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        document.getElementById('cancelProviderBtn').onclick = () => overlay.remove();
        document.getElementById('selectGmail').onclick = () => { overlay.remove(); showOAuthPopup('gmail'); };
        document.getElementById('selectOutlook').onclick = () => { overlay.remove(); showOAuthPopup('outlook'); };
    }

    // Initialize global listeners for account linking buttons across all pages
    document.addEventListener('click', (e) => {
        if (e.target.closest('#bulkAddAccountBtn') || e.target.closest('.link-acc-trigger')) {
            window.promptAccountLinking();
        }
    });


    function updateRotationInfo() {
        const accounts = JSON.parse(localStorage.getItem('connectedAccounts') || '[]');
        const info = document.getElementById('activeAccountsInfo');
        if (info) {
            info.innerHTML = `<i class="ph ph-envelope-simple"></i> Using ${accounts.length} active account${accounts.length > 1 ? 's' : ''}`;
        }
    }

    function updateAccountSelectors() {
        const composeSelect = document.getElementById('senderAccountSelect');
        const bulkSelect = document.getElementById('bulkSenderSelect');
        const accounts = JSON.parse(localStorage.getItem('connectedAccounts') || '[]');

        if (composeSelect) {
            composeSelect.innerHTML = accounts.map(acc => `
                <option value="${acc.email}" ${acc.label === 'primary' ? 'selected' : ''}>
                    ${acc.provider === 'gmail' ? 'Gmail' : 'Outlook'}: ${acc.email}
                </option>
            `).join('');
        }
        
        if (bulkSelect) {
            const rotationOption = accounts.length > 1 ? '<option value="rotate">✨ Smart Account Rotation</option>' : '';
            const accountOptions = accounts.map(acc => `
                <option value="${acc.email}">
                    ${acc.provider === 'gmail' ? 'Gmail' : 'Outlook'}: ${acc.email}
                </option>
            `).join('');
            bulkSelect.innerHTML = rotationOption + accountOptions;
        }
    }

    initConnectedAccounts();
    updateAccountSelectors();

    // -------------------------------------------------------------------------
    // 0.2 Account & Profile Management
    // -------------------------------------------------------------------------
    function initAccount() {
        const name = localStorage.getItem('profileName') || 'Jane Doe';
        const email = localStorage.getItem('profileEmail') || 'jane.doe@example.com';
        
        const nameDisplay = document.getElementById('profileNameDisplay');
        const emailDisplay = document.getElementById('profileEmailDisplay');
        const nameInput = document.getElementById('accountNameInput');
        const emailInput = document.getElementById('accountEmailInput');

        if (nameDisplay) nameDisplay.innerText = name;
        if (emailDisplay) emailDisplay.innerText = email;
        if (nameInput) nameInput.value = name;
        if (emailInput) emailInput.value = email;
    }

    const saveAccountBtn = document.getElementById('saveAccountBtn');
    if (saveAccountBtn) {
        saveAccountBtn.onclick = async () => {
            const newName = document.getElementById('accountNameInput').value;
            const newEmail = document.getElementById('accountEmailInput').value.trim();
            const token = localStorage.getItem('token');

            saveAccountBtn.disabled = true;
            try {
                const apiRoot = window.getApiRoot();
                const res = await fetch(`${apiRoot}/api/auth/update`, {
                    method: "PUT",
                    headers: { 
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({ name: newName, email: newEmail })
                });

                if (res.ok) {
                    const data = await res.json();
                    localStorage.setItem('profileName', data.user.name);
                    localStorage.setItem('profileEmail', data.user.email);
                    localStorage.setItem('token', data.token);
                    initAccount();
                    showToast("Profile updated!", "success");
                }
            } catch (err) {
                showToast("Update failed", "error");
            }
            saveAccountBtn.disabled = false;
        };
    }
    
    initAccount();

    // -------------------------------------------------------------------------
    // 1. Navigation & Theme Toggle
    // -------------------------------------------------------------------------
    const sidebar = document.getElementById('sidebar');
    const openSidebarBtn = document.getElementById('openSidebar');
    const closeSidebarBtn = document.getElementById('closeSidebar');

    if(openSidebarBtn) openSidebarBtn.onclick = () => sidebar.classList.add('open');
    if(closeSidebarBtn) closeSidebarBtn.onclick = () => sidebar.classList.remove('open');

    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const root = document.documentElement;

    const savedTheme = localStorage.getItem('theme') || 'dark';
    root.setAttribute('data-theme', savedTheme);
    if(themeIcon) themeIcon.className = savedTheme === 'dark' ? 'ph ph-sun' : 'ph ph-moon';

    if(themeToggleBtn) {
        themeToggleBtn.onclick = () => {
            const current = root.getAttribute('data-theme');
            const target = current === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', target);
            localStorage.setItem('theme', target);
            if(themeIcon) themeIcon.className = target === 'dark' ? 'ph ph-sun' : 'ph ph-moon';
            initParticles();
        };
    }

    // -------------------------------------------------------------------------
    // 4. Spam Meter Logic
    // -------------------------------------------------------------------------
    const spamKeywords = ["free", "buy now", "click here", "urgent", "credit card", "discount", "$$$", "guarantee"];
    
    function calculateSpamRisk(text) {
        if(!text.trim()) return { score: 0, issues: [] };
        let score = 0;
        let issues = [];
        const lower = text.toLowerCase();
        
        if ((lower.match(/!/g) || []).length > 2) { score += 15; issues.push("Too many exclamation marks"); }
        if (text === text.toUpperCase() && text.length > 20) { score += 40; issues.push("Excessive use of ALL CAPS"); }
        
        spamKeywords.forEach(word => {
            if(lower.includes(word)) { score += 12; issues.push(`Spam keyword: "${word}"`); }
        });

        if(text.length < 50) { score += 10; issues.push("Email content is too short"); }
        if(score > 100) score = 100;
        return { score, issues };
    }

    function updateSpamMeter() {
        const body = document.getElementById('emailBody');
        if(!body) return;
        
        const { score, issues } = calculateSpamRisk(body.value);
        const scoreEl = document.getElementById('spamScore');
        const fillEl = document.getElementById('meterFill');
        const statusEl = document.getElementById('spamStatus');
        const issuesPanel = document.getElementById('spamIssuesList');
        const issuesUl = document.getElementById('issuesList');

        if(scoreEl) scoreEl.innerText = score;
        if(fillEl) {
            const offset = 125 - (score * 1.25);
            fillEl.style.strokeDashoffset = offset;
            fillEl.className = `meter-fill ${score > 50 ? 'danger' : score > 25 ? 'warning' : 'safe'}`;
        }
        
        if(statusEl) {
            statusEl.innerText = score > 50 ? "High Risk! Avoid sending." : score > 25 ? "Moderate Risk. Optimization recommended." : "Low Risk. Safe to send.";
            statusEl.className = `status-tag ${score > 50 ? 'failed' : score > 25 ? 'warning' : 'sent'}`;
        }

        if(issuesPanel && issuesUl) {
            if(issues.length > 0) {
                issuesPanel.classList.remove('hidden');
                issuesUl.innerHTML = issues.map(i => `<li>${i}</li>`).join('');
            } else {
                issuesPanel.classList.add('hidden');
            }
        }
    }

    const emailBody = document.getElementById('emailBody');
    if(emailBody) emailBody.addEventListener('input', updateSpamMeter);

    // -------------------------------------------------------------------------
    // 5. AI Generate Simulation
    // -------------------------------------------------------------------------
    const aiGenerateBtn = document.getElementById('aiGenerateBtn');
    if(aiGenerateBtn) {
        aiGenerateBtn.onclick = () => {
            const promptInput = document.getElementById('aiPrompt');
            const targetBody = document.getElementById('emailBody') || document.getElementById('bulkBody');
            if(!promptInput || !targetBody) return;

            const prompt = promptInput.value.trim();
            if(!prompt) { showToast("Enter a prompt first", "error"); return; }

            aiGenerateBtn.disabled = true;
            aiGenerateBtn.innerHTML = `<i class="ph ph-circle-notch animate-spin"></i> Generating...`;

            const mockTemplate = `Hello,\n\nI was just looking into your project and I'm really impressed with what you're building. I'd love to discuss how our solutions can help you scale even faster.\n\nAre you available for a 10-minute chat next week?\n\nBest regards,\n[Your Name]`;
            
            let i = 0;
            targetBody.value = "";
            const interval = setInterval(() => {
                targetBody.value += mockTemplate.charAt(i);
                i++;
                if(i >= mockTemplate.length) {
                    clearInterval(interval);
                    aiGenerateBtn.disabled = false;
                    aiGenerateBtn.innerHTML = `<i class="ph ph-sparkle"></i> Generate Draft`;
                    updateSpamMeter();
                }
            }, 15);
        };
    }

    // -------------------------------------------------------------------------
    // 6. UI Utils & Toast
    // -------------------------------------------------------------------------
    window.showToast = function(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if(!container) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="ph ph-info"></i> ${message}`;
        container.appendChild(toast);
        setTimeout(() => { toast.classList.add('fade-out'); setTimeout(() => toast.remove(), 400); }, 3000);
    };

    // -------------------------------------------------------------------------
    // 7. Particles Canvas
    // -------------------------------------------------------------------------
    function initParticles() {
        const canvas = document.getElementById('particleCanvas');
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        let particles = [];
        const count = 40;
        
        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.onresize = resize;
        resize();

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 0.5 - 0.25;
                this.speedY = Math.random() * 0.5 - 0.25;
                this.opacity = Math.random() * 0.5;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if(this.x > canvas.width) this.x = 0;
                if(this.x < 0) this.x = canvas.width;
                if(this.y > canvas.height) this.y = 0;
                if(this.y < 0) this.y = canvas.height;
            }
            draw() {
                ctx.fillStyle = `rgba(244, 199, 83, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        particles = Array.from({ length: count }, () => new Particle());

        function animate() {
            ctx.clearRect(0,0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            requestAnimationFrame(animate);
        }
        animate();
    }
    
    initParticles();
    initRecipientSuggestions();
});
