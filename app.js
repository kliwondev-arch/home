/* app.js - Client-side interactivity for kliwondev-arch github homepage */

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. TAB NAVIGATION ---
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    const terminalInput = document.getElementById('terminal-stdin');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Toggle buttons
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Toggle panes
            tabPanes.forEach(pane => pane.classList.remove('active'));
            const activePane = document.getElementById(`pane-${targetTab}`);
            if (activePane) {
                activePane.classList.add('active');
            }

            // Autofocus terminal if selected
            if (targetTab === 'terminal' && terminalInput) {
                setTimeout(() => terminalInput.focus(), 50);
            }
        });
    });

    // Global shortcut '/' to focus search
    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && document.activeElement !== document.getElementById('global-search') && document.activeElement !== terminalInput) {
            e.preventDefault();
            document.getElementById('global-search').focus();
        }
    });

    // --- 2. TYPEWRITER EFFECT ---
    const typewriterText = document.getElementById('typewriter-text');
    const words = ["Rust tooling", "minimalist layouts", "Arch Linux", "open source contribution", "responsive UI designs"];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function typeEffect() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            typewriterText.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // faster deletion
        } else {
            typewriterText.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 100;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typingSpeed = 1500; // pause at end of word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typingSpeed = 500; // pause before typing next
        }

        setTimeout(typeEffect, typingSpeed);
    }
    
    if (typewriterText) {
        typeEffect();
    }

    // --- 3. REPOSITORY DATABASE & FILTERING ---
    const repositories = [
        {
            id: "arch-installer",
            name: "arch-installer",
            description: "A modular and customizable Arch Linux installer with a user-friendly CLI configuration wizard.",
            lang: "Shell",
            stars: 482,
            forks: 91,
            type: "sources",
            topics: ["arch-linux", "cli", "shell-script", "installer"],
            updated: "2 days ago"
        },
        {
            id: "kliwon-wm",
            name: "kliwon-wm",
            description: "A dynamic, keyboard-driven tiling window manager for Wayland built with Rust and wlroots.",
            lang: "Rust",
            stars: 329,
            forks: 34,
            type: "sources",
            topics: ["rust", "window-manager", "wayland", "wlroots", "wm"],
            updated: "1 week ago"
        },
        {
            id: "dotfiles",
            name: "dotfiles",
            description: "Personal configuration files (Hyprland, Waybar, Neovim, Kitty, Fish) optimized for efficiency.",
            lang: "Lua",
            stars: 254,
            forks: 58,
            type: "sources",
            topics: ["dotfiles", "hyprland", "neovim", "kitty-terminal", "lua"],
            updated: "5 days ago"
        },
        {
            id: "go-pack",
            name: "go-pack",
            description: "High-performance utility package and request multiplexer library written in pure Go.",
            lang: "Go",
            stars: 197,
            forks: 18,
            type: "sources",
            topics: ["go", "utilities", "http-router", "backend"],
            updated: "3 weeks ago"
        },
        {
            id: "neofetch-premium",
            name: "neofetch-premium",
            description: "A modern neofetch alternative with customizable CPU core temperature graphs and inline image previews.",
            lang: "Rust",
            stars: 114,
            forks: 12,
            type: "sources",
            topics: ["rust", "neofetch", "cli-app", "system-info"],
            updated: "1 month ago"
        },
        {
            id: "glass-portfolio",
            name: "glass-portfolio",
            description: "This personal homepage styled like GitHub with an interactive terminal emulation layout.",
            lang: "JavaScript",
            stars: 98,
            forks: 6,
            type: "sources",
            topics: ["portfolio", "glassmorphism", "html5", "css3", "vanilla-js"],
            updated: "Just now"
        },
        {
            id: "web-crawler-rs",
            name: "web-crawler-rs",
            description: "Fast, asynchronous web crawler using reqwest and tokio, designed to extract metadata recursively.",
            lang: "Rust",
            stars: 76,
            forks: 8,
            type: "sources",
            topics: ["rust", "async", "crawler", "tokio"],
            updated: "2 months ago"
        },
        {
            id: "dotfiles-legacy",
            name: "dotfiles-legacy",
            description: "Archived configurations for i3-gaps window manager and polybar setup.",
            lang: "Shell",
            stars: 42,
            forks: 14,
            type: "forks",
            topics: ["dotfiles", "i3-gaps", "bash", "legacy"],
            updated: "1 year ago"
        }
    ];

    const repoListContainer = document.getElementById('repositories-list');
    const repoSearchInput = document.getElementById('repo-search-input');
    const filterTypeSelect = document.getElementById('filter-type');
    const filterLangSelect = document.getElementById('filter-lang');
    const activeFiltersNotice = document.getElementById('active-filters-notice');
    const filterCountText = document.getElementById('filter-count');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    const repoCountBadge = document.getElementById('repo-count-badge');

    // Star tracking (session-based)
    let starredRepoIds = new Set();

    function renderRepositories() {
        if (!repoListContainer) return;

        const query = repoSearchInput.value.toLowerCase().trim();
        const typeFilter = filterTypeSelect.value;
        const langFilter = filterLangSelect.value.toLowerCase();

        // Apply filters
        const filteredRepos = repositories.filter(repo => {
            const matchesQuery = repo.name.toLowerCase().includes(query) || repo.description.toLowerCase().includes(query);
            const matchesType = typeFilter === 'all' || repo.type === typeFilter;
            const matchesLang = langFilter === 'all' || repo.lang.toLowerCase() === langFilter;
            return matchesQuery && matchesType && matchesLang;
        });

        // Toggle filter notification
        const isFiltering = query !== "" || typeFilter !== "all" || langFilter !== "all";
        if (isFiltering) {
            activeFiltersNotice.style.display = 'flex';
            filterCountText.textContent = filteredRepos.length;
        } else {
            activeFiltersNotice.style.display = 'none';
        }

        // Update badge count
        if (repoCountBadge) {
            repoCountBadge.textContent = filteredRepos.length;
        }

        // Generate elements
        repoListContainer.innerHTML = '';
        if (filteredRepos.length === 0) {
            repoListContainer.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 48px; border-top: 1px solid var(--color-border);">
                    <i class="fa-regular fa-folder-open" style="font-size: 36px; color: var(--color-text-muted); margin-bottom: 12px;"></i>
                    <h3 style="color: var(--color-text-white);">No repositories found</h3>
                    <p style="color: var(--color-text-muted);">Try adjusting your filters or search keywords.</p>
                </div>
            `;
            return;
        }

        filteredRepos.forEach(repo => {
            const isStarred = starredRepoIds.has(repo.id);
            const starText = isStarred ? 'Starred' : 'Star';
            const starIconClass = isStarred ? 'fa-solid fa-star' : 'fa-regular fa-star';
            const starBtnClass = isStarred ? 'btn-star starred' : 'btn-star';
            const currentStars = isStarred ? repo.stars + 1 : repo.stars;

            const repoItem = document.createElement('div');
            repoItem.className = 'list-repo-item';
            repoItem.innerHTML = `
                <div class="list-repo-left">
                    <div class="list-repo-title-row">
                        <a href="#" class="list-repo-name">${repo.name}</a>
                        <span class="repo-visibility">${repo.type === 'forks' ? 'Fork' : 'Public'}</span>
                    </div>
                    <p class="list-repo-desc">${repo.description}</p>
                    <div class="list-repo-topics">
                        ${repo.topics.map(topic => `<a href="#" class="topic-tag">${topic}</a>`).join('')}
                    </div>
                    <div class="list-repo-meta">
                        <span class="repo-lang">
                            <span class="lang-color lang-${repo.lang.toLowerCase()}"></span>
                            ${repo.lang}
                        </span>
                        <a href="#" class="meta-link"><i class="fa-regular fa-star"></i> <span class="stars-count">${currentStars}</span></a>
                        <a href="#" class="meta-link"><i class="fa-solid fa-code-fork"></i> ${repo.forks}</a>
                        <span>Updated ${repo.updated}</span>
                    </div>
                </div>
                <div class="list-repo-right">
                    <button class="${starBtnClass}" data-id="${repo.id}">
                        <i class="${starIconClass}"></i> <span class="star-text">${starText}</span>
                    </button>
                </div>
            `;

            // Attach Star listener inside repositories view
            const starBtn = repoItem.querySelector('.btn-star');
            starBtn.addEventListener('click', () => toggleStar(repo.id));

            repoListContainer.appendChild(repoItem);
        });
    }

    function toggleStar(repoId) {
        if (starredRepoIds.has(repoId)) {
            starredRepoIds.delete(repoId);
        } else {
            starredRepoIds.add(repoId);
        }
        
        // Synchronize display
        renderRepositories();
        updatePinnedReposStars();
    }

    function updatePinnedReposStars() {
        const pinnedCards = document.querySelectorAll('#pinned-repos-grid .repo-card');
        pinnedCards.forEach(card => {
            const id = card.getAttribute('data-repo-id');
            const starBtn = card.querySelector('.btn-star');
            const starCountEl = card.querySelector('.stars-count');
            
            const repoData = repositories.find(r => r.id === id);
            if (!repoData || !starBtn) return;

            const isStarred = starredRepoIds.has(id);
            if (isStarred) {
                starBtn.classList.add('starred');
                starBtn.querySelector('i').className = 'fa-solid fa-star';
                starBtn.querySelector('.star-text').textContent = 'Starred';
                starCountEl.textContent = repoData.stars + 1;
            } else {
                starBtn.classList.remove('starred');
                starBtn.querySelector('i').className = 'fa-regular fa-star';
                starBtn.querySelector('.star-text').textContent = 'Star';
                starCountEl.textContent = repoData.stars;
            }
        });
    }

    // Attach listeners for filters
    if (repoSearchInput) repoSearchInput.addEventListener('input', renderRepositories);
    if (filterTypeSelect) filterTypeSelect.addEventListener('change', renderRepositories);
    if (filterLangSelect) filterLangSelect.addEventListener('change', renderRepositories);
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            repoSearchInput.value = '';
            filterTypeSelect.value = 'all';
            filterLangSelect.value = 'all';
            renderRepositories();
        });
    }

    // Attach star listeners to Pinned Repos initially
    document.querySelectorAll('#pinned-repos-grid .repo-card .btn-star').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = btn.closest('.repo-card');
            const id = card.getAttribute('data-repo-id');
            toggleStar(id);
        });
    });

    // Initial render
    renderRepositories();

    // --- 4. CONTRIBUTION CALENDAR GENERATOR ---
    const calendarGrid = document.getElementById('calendar-grid');
    const tooltip = document.getElementById('calendar-tooltip');
    
    function generateCalendar() {
        if (!calendarGrid) return;
        
        calendarGrid.innerHTML = '';
        const today = new Date();
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(today.getFullYear() - 1);
        
        // Find starting day (Sunday) from one year ago to align calendar columns
        const startDay = new Date(oneYearAgo);
        const dayOfWeek = startDay.getDay();
        startDay.setDate(startDay.getDate() - dayOfWeek);

        const totalDays = 371; // 53 weeks * 7 days
        
        for (let i = 0; i < totalDays; i++) {
            const currentDate = new Date(startDay);
            currentDate.setDate(startDay.getDate() + i);
            
            // Determine commit probability and level
            let level = 0;
            let commits = 0;
            
            // Make weekends less active, simulate streaks, and generate levels
            const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
            const noise = Math.random();
            
            if (isWeekend) {
                if (noise > 0.8) {
                    commits = Math.floor(Math.random() * 3) + 1;
                }
            } else {
                if (noise > 0.3) { // 70% chance of commits on weekdays
                    commits = Math.floor(Math.random() * 8) + 1;
                }
            }
            
            if (commits === 0) level = 0;
            else if (commits <= 2) level = 1;
            else if (commits <= 4) level = 2;
            else if (commits <= 6) level = 3;
            else level = 4;
            
            const cell = document.createElement('div');
            cell.className = `calendar-day level-${level}`;
            
            // Format date string for tooltip
            const options = { month: 'short', day: 'numeric', year: 'numeric' };
            const dateString = currentDate.toLocaleDateString('en-US', options);
            const commitText = commits === 0 ? 'No contributions' : `${commits} contribution${commits > 1 ? 's' : ''}`;
            cell.setAttribute('data-info', `${commitText} on ${dateString}`);
            
            // Tooltip interactivity
            cell.addEventListener('mouseover', (e) => {
                const info = cell.getAttribute('data-info');
                tooltip.textContent = info;
                tooltip.style.display = 'block';
                
                const rect = cell.getBoundingClientRect();
                tooltip.style.left = `${rect.left + window.scrollX - tooltip.offsetWidth / 2 + 5}px`;
                tooltip.style.top = `${rect.top + window.scrollY - tooltip.offsetHeight - 8}px`;
            });
            
            cell.addEventListener('mouseleave', () => {
                tooltip.style.display = 'none';
            });
            
            calendarGrid.appendChild(cell);
        }
    }
    
    generateCalendar();

    // --- 5. INTERACTIVE TERMINAL SIMULATOR ---
    const terminalOutput = document.getElementById('terminal-output');
    const terminalBody = document.getElementById('terminal-body');
    const terminalCursor = document.querySelector('.custom-cursor');
    const terminalClearBtn = document.getElementById('btn-term-clear');

    // Keep cursor aligned with stdin text width
    function alignCursor() {
        if (!terminalInput || !terminalCursor) return;
        const textLength = terminalInput.value.length;
        // Approximation of monospaced character width: 8px
        terminalCursor.style.left = `${textLength * 8}px`;
    }

    if (terminalInput) {
        terminalInput.addEventListener('input', alignCursor);
        terminalInput.addEventListener('keydown', alignCursor);
        
        // Refocus input if user clicks terminal window
        if (terminalBody) {
            terminalBody.addEventListener('click', () => {
                terminalInput.focus();
            });
        }
        
        // Terminal Command Processor
        terminalInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const commandLine = terminalInput.value;
                terminalInput.value = '';
                alignCursor();
                
                processCommand(commandLine);
            }
        });
    }

    if (terminalClearBtn) {
        terminalClearBtn.addEventListener('click', () => {
            if (terminalOutput) {
                terminalOutput.innerHTML = `
                    <div class="welcome-text">
                        <p>Terminal output cleared. Type <span class="term-highlight">help</span> to list commands.</p>
                    </div>
                `;
            }
        });
    }

    function processCommand(rawCmd) {
        const trimmed = rawCmd.trim();
        if (!trimmed) {
            // Empty command, just print newline
            appendHistoryLine('', '');
            return;
        }

        const args = trimmed.split(' ');
        const cmd = args[0].toLowerCase();
        const cmdArgs = args.slice(1);
        
        let result = '';
        
        switch (cmd) {
            case 'help':
                result = `
Available commands:
  <span class="term-highlight">neofetch</span>     - Display system info & Ascii logo
  <span class="term-highlight">repos</span>        - List public repositories & statistics
  <span class="term-highlight">skills</span>       - Show technical skills breakdown
  <span class="term-highlight">contact</span>      - Get contact details & social media links
  <span class="term-highlight">cowsay &lt;txt&gt;</span>  - Make a cow speak your text
  <span class="term-highlight">theme &lt;name&gt;</span>  - Switch terminal theme (<span class="term-highlight">dark</span>, <span class="term-highlight">glass</span>, <span class="term-highlight">matrix</span>)
  <span class="term-highlight">clear</span>        - Clear terminal history
  <span class="term-highlight">help</span>         - Print this command list
`;
                break;
            case 'neofetch':
                result = `
<div class="neofetch-output">
  <pre style="color: var(--color-arch-blue); text-shadow: 0 0 4px var(--color-arch-blue-glow);">
      /\\
     /  \\
    /\\   \\
   /  __  \\
  /  (  )  \\
 /  (____)  \\
/            \\
/____________..\\
  </pre>
  <div class="neofetch-info">
    <div class="neofetch-user-host">kliwon@arch-pc</div>
    <div><span class="neofetch-field">OS</span>: Arch Linux x86_64</div>
    <div><span class="neofetch-field">Kernel</span>: 5.15.110-arch-1-premium</div>
    <div><span class="neofetch-field">Uptime</span>: 13 days, 2 hours, 14 mins</div>
    <div><span class="neofetch-field">Shell</span>: bash 5.1.16</div>
    <div><span class="neofetch-field">DE</span>: Hyprland (Wayland)</div>
    <div><span class="neofetch-field">WM</span>: kliwon-wm (Rust-wlroots)</div>
    <div><span class="neofetch-field">Terminal</span>: kitty</div>
    <div><span class="neofetch-field">CPU</span>: AMD Ryzen 9 5900X (12) @ 3.70GHz</div>
    <div><span class="neofetch-field">Memory</span>: 9.42GiB / 31.33GiB</div>
  </div>
</div>
`;
                break;
            case 'repos':
                const repoLines = repositories.map(r => {
                    const starredText = starredRepoIds.has(r.id) ? '⭐(starred)' : '';
                    return `  • <span class="term-highlight">${r.name.padEnd(20)}</span> [${r.lang.padEnd(10)}] Stars: ${r.stars.toString().padEnd(4)} Forks: ${r.forks.toString().padEnd(3)} ${starredText}`;
                }).join('\n');
                
                result = `
Public Repositories (${repositories.length}):
${repoLines}
`;
                break;
            case 'skills':
                result = `
Technical Skillset Matrix:
  <span class="term-highlight">Languages:</span>
    - Rust         [██████████] 90% (Window Managers, Async Daemons)
    - Go           [████████░░] 80% (Microservices, HTTP Routers)
    - TypeScript   [████████░░] 80% (Frontend SPAs, Node utils)
    - C/C++        [██████░░░░] 60% (Linux system integrations)
    - Shell/Bash   [█████████░] 90% (Automation, System configurations)
  <span class="term-highlight">Technologies:</span>
    - Docker       [████████░░] 80%
    - Linux/Arch   [██████████] 95%
    - Wayland      [███████░░░] 70%
    - Git/CI-CD    [████████░░] 80%
`;
                break;
            case 'contact':
                result = `
Connect with kliwondev-arch:
  - <span class="term-highlight">Email:</span>      kliwondev@gmail.com
  - <span class="term-highlight">Website:</span>    https://kliwondev.github.io
  - <span class="term-highlight">Twitter:</span>    @kliwondev
  - <span class="term-highlight">Location:</span>   Indonesia
`;
                break;
            case 'cowsay':
                const text = cmdArgs.join(' ') || 'Moo! Give me something to say.';
                const borderLength = text.length + 2;
                const dashes = '-'.repeat(borderLength);
                result = `
  ${dashes}
  &lt; ${text} &gt;
  ${dashes}
         \\   ^__^
          \\  (oo)\\_______
             (__)\\       )\\/\\
                 ||----w |
                 ||     ||
`;
                break;
            case 'theme':
                const themeName = cmdArgs[0] ? cmdArgs[0].toLowerCase() : '';
                const termWindow = document.querySelector('.terminal-container');
                if (themeName === 'matrix') {
                    termWindow.style.borderColor = '#00ff00';
                    termWindow.style.boxShadow = '0 0 20px rgba(0, 255, 0, 0.2)';
                    terminalInput.style.color = '#00ff00';
                    terminalCursor.style.backgroundColor = '#00ff00';
                    document.querySelectorAll('.terminal-prompt').forEach(p => p.style.color = '#00aa00');
                    document.querySelectorAll('.term-highlight').forEach(h => h.style.color = '#00ff00');
                    result = 'Switched to matrix green theme.';
                } else if (themeName === 'glass') {
                    termWindow.style.borderColor = 'var(--color-border)';
                    termWindow.style.boxShadow = 'var(--shadow-premium)';
                    terminalInput.style.color = 'var(--color-text-primary)';
                    terminalCursor.style.backgroundColor = 'var(--color-arch-blue)';
                    document.querySelectorAll('.terminal-prompt').forEach(p => p.style.color = 'var(--color-git-green)');
                    document.querySelectorAll('.term-highlight').forEach(h => h.style.color = 'var(--color-arch-blue)');
                    result = 'Switched to standard glassmorphic theme.';
                } else if (themeName === 'dark' || themeName === 'clear') {
                    termWindow.style.borderColor = '#000';
                    termWindow.style.boxShadow = 'none';
                    terminalInput.style.color = '#fff';
                    terminalCursor.style.backgroundColor = '#fff';
                    result = 'Switched to plain dark terminal theme.';
                } else {
                    result = 'Unknown theme. Available: <span class="term-highlight">dark</span>, <span class="term-highlight">glass</span>, <span class="term-highlight">matrix</span>';
                }
                break;
            case 'clear':
                if (terminalOutput) {
                    terminalOutput.innerHTML = `
                        <div class="welcome-text">
                            <p>Terminal history cleared.</p>
                        </div>
                    `;
                }
                return; // skip standard history appending
            default:
                result = `bash: command not found: ${cmd}. Type <span class="term-highlight">help</span> for assistance.`;
        }

        appendHistoryLine(trimmed, result);
    }

    function appendHistoryLine(cmd, output) {
        if (!terminalOutput) return;

        const historyItem = document.createElement('div');
        historyItem.className = 'terminal-history-item';
        historyItem.innerHTML = `
            <div class="terminal-history-cmd">
                <span class="terminal-prompt">[kliwon@arch-pc ~]$</span>
                <span>${cmd}</span>
            </div>
            <div class="terminal-history-result">${output}</div>
        `;
        
        terminalOutput.appendChild(historyItem);
        
        // Scroll terminal to the bottom
        if (terminalBody) {
            terminalBody.scrollTop = terminalBody.scrollHeight;
        }
    }

    // --- 6. POPULATE ACTIVITY FEED TIMELINE ---
    const timelineContainer = document.getElementById('activity-timeline');
    
    const activityData = [
        {
            type: "commit",
            repo: "kliwon-wm",
            branch: "main",
            count: 3,
            date: "2 hours ago",
            commits: [
                { sha: "8f1a23c", msg: "feat: implement wayland subsurfaces rendering using wlroots protocols" },
                { sha: "4b92c10", msg: "fix: resolve window focus snapping issue on multi-monitor setups" },
                { sha: "6e0d3f2", msg: "refactor: optimize keybinding parser lookup performance" }
            ]
        },
        {
            type: "release",
            repo: "arch-installer",
            tag: "v1.2.0-beta",
            date: "Yesterday",
            desc: "Released v1.2.0-beta - CLI Installer Wizard Refactor. Fixes automatic partition table generation and grub settings."
        },
        {
            type: "commit",
            repo: "dotfiles",
            branch: "main",
            count: 2,
            date: "3 days ago",
            commits: [
                { sha: "c182da9", msg: "style: modify hyprland active window glow border to neon cyan" },
                { sha: "d9e84b2", msg: "chore: update plugins structure in lazy.nvim" }
            ]
        },
        {
            type: "commit",
            repo: "go-pack",
            branch: "dev",
            count: 1,
            date: "1 week ago",
            commits: [
                { sha: "a1b2c3d", msg: "feat: add secure CSRF cookie generation middleware" }
            ]
        }
    ];

    function renderTimeline() {
        if (!timelineContainer) return;
        
        timelineContainer.innerHTML = '';
        
        activityData.forEach(act => {
            const item = document.createElement('div');
            
            if (act.type === 'commit') {
                item.className = 'timeline-item commit';
                item.innerHTML = `
                    <div class="timeline-icon" title="Code commit">
                        <i class="fa-solid fa-code-commit"></i>
                    </div>
                    <div class="timeline-content">
                        <div class="timeline-title-row">
                            <strong>kliwondev-arch</strong> pushed ${act.count} commit${act.count > 1 ? 's' : ''} to 
                            <a href="#">main</a> in <a href="#" class="term-highlight">${act.repo}</a>
                            <span class="timeline-date">${act.date}</span>
                        </div>
                        <div class="timeline-commits-card">
                            ${act.commits.map(c => `
                                <div class="commit-log">
                                    <span class="commit-sha">${c.sha}</span>
                                    <span class="commit-message" title="${c.msg}">${c.msg}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            } else if (act.type === 'release') {
                item.className = 'timeline-item release';
                item.innerHTML = `
                    <div class="timeline-icon" title="New release">
                        <i class="fa-solid fa-tag"></i>
                    </div>
                    <div class="timeline-content">
                        <div class="timeline-title-row">
                            <strong>kliwondev-arch</strong> released version 
                            <a href="#" class="term-highlight">${act.tag}</a> of <a href="#">${act.repo}</a>
                            <span class="timeline-date">${act.date}</span>
                        </div>
                        <p style="font-size:12px; color:var(--color-text-muted); padding-left: 4px;">
                            ${act.desc}
                        </p>
                    </div>
                `;
            }
            
            timelineContainer.appendChild(item);
        });
    }

    renderTimeline();
});
