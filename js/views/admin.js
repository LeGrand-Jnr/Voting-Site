/**
 * admin.js
 * Admin Dashboard View
 * Expanded to handle Multi-elections, Image Overrides, and Department targets.
 */

const AdminView = {
    currentElectionId: null,

    render(container) {
        // Build sub-navigation for elections
        const elections = Store.getElections();
        if (elections.length > 0 && !this.currentElectionId) {
            this.currentElectionId = elections[0].id; // Default to first
        }

        const layout = `
            <div style="width: 100%; max-width: 1400px; margin: 0 auto; display: flex; flex-direction: column; gap: 2rem; padding-bottom: 4rem;">
                
                <!-- Header -->
                <div style="display: flex; justify-content: space-between; align-items: center; background: var(--glass-bg); backdrop-filter: var(--glass-blur); padding: 1rem 2rem; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); border: 1px solid var(--glass-border);">
                    <div>
                        <h2 style="color: var(--text-primary);"><i class="fa-solid fa-shield-halved" style="color: var(--primary-color);"></i> Master Admin Dashboard</h2>
                        <p style="color: var(--text-tertiary); font-size: 0.875rem;">Manage all elections and candidates</p>
                    </div>
                    <button id="adminLogoutBtn" class="btn btn-secondary btn-sm">
                        <i class="fa-solid fa-sign-out-alt"></i> Logout
                    </button>
                </div>

                <div style="display: grid; grid-template-columns: 280px 1fr; gap: 2rem; align-items: start;">
                    
                    <!-- Sidebar: Election Context & Nav -->
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div class="glass-card" style="padding: 1.5rem;">
                            <h3 style="margin-bottom: 1rem; font-size: 1rem; text-transform: uppercase; color: var(--text-secondary); letter-spacing: 1px;">Selected Election</h3>
                            <select id="electionContextSelect" class="form-control" style="font-weight: 600; background: var(--primary-color); color: white; border: none; cursor: pointer; border-radius: var(--radius-md);">
                                ${elections.length === 0 ? '<option value="">No Elections Available</option>' : ''}
                                ${elections.map(e => `
                                    <option value="${e.id}" ${e.id === this.currentElectionId ? 'selected' : ''}>
                                        ${e.name} ${e.status === 'archived' ? '(Archived)' : ''}
                                    </option>
                                `).join('')}
                            </select>
                            
                            <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 1.5rem 0;">

                            <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.5rem;" id="adminNav">
                                <li>
                                    <button class="admin-nav-btn active" data-view="results" style="width: 100%; text-align: left; padding: 0.75rem 1rem; border-radius: var(--radius-md); font-weight: 500; font-size: 1rem; display: flex; align-items: center; gap: 0.75rem; transition: background var(--transition-fast);">
                                        <i class="fa-solid fa-chart-pie" style="width: 20px;"></i> Graphical Results
                                    </button>
                                </li>
                                <li>
                                    <button class="admin-nav-btn" data-view="candidates" style="width: 100%; text-align: left; padding: 0.75rem 1rem; border-radius: var(--radius-md); font-weight: 500; font-size: 1rem; display: flex; align-items: center; gap: 0.75rem; transition: background var(--transition-fast);">
                                        <i class="fa-solid fa-users" style="width: 20px;"></i> Candidates Edit
                                    </button>
                                </li>
                                <li>
                                    <button class="admin-nav-btn" data-view="settings" style="width: 100%; text-align: left; padding: 0.75rem 1rem; border-radius: var(--radius-md); font-weight: 500; font-size: 1rem; display: flex; align-items: center; gap: 0.75rem; transition: background var(--transition-fast);">
                                        <i class="fa-solid fa-gear" style="width: 20px;"></i> Manage Elections
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <!-- Main Content Area -->
                    <div id="adminContentArea" class="glass-card" style="min-height: 600px;">
                        <!-- Injected by sub-views -->
                    </div>
                </div>

            </div>
        `;

        container.innerHTML = layout;
        
        const style = document.createElement('style');
        style.textContent = `
            .admin-nav-btn { background: transparent; color: var(--text-secondary); cursor: pointer; border: none; }
            .admin-nav-btn:hover { background: rgba(0,0,0,0.03); color: var(--text-primary); }
            .admin-nav-btn.active { background: var(--primary-color) !important; color: white !important; box-shadow: var(--shadow-sm); }
            
            /* Chart CSS for Graphical Analysis */
            .bar-chart-container { display: flex; align-items: flex-end; height: 250px; gap: 2rem; padding: 2rem 0; border-bottom: 1px solid var(--border-color); margin-bottom: 2rem; overflow-x: auto; }
            .bar-col { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; width: 80px; flex-shrink: 0; }
            .bar-fill { width: 100%; background: var(--primary-color); border-radius: var(--radius-md) var(--radius-md) 0 0; transition: height 1s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: var(--shadow-sm); position: relative; }
            .bar-val { margin-bottom: 0.5rem; font-weight: 600; color: var(--primary-dark); }
            .bar-label { margin-top: 0.5rem; font-size: 0.75rem; text-align: center; color: var(--text-secondary); line-height: 1.2; word-wrap: break-word; width: 100%; }
        `;
        container.appendChild(style);

        this.bindEvents();
        
        // Render initial view
        if (this.currentElectionId) {
            this.renderResults(); 
        } else {
            this.renderSettings(); // Go to manage elections if none exist
            // Highlight right nav
            document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
            document.querySelector('.admin-nav-btn[data-view="settings"]').classList.add('active');
        }
    },

    bindEvents() {
        document.getElementById('adminLogoutBtn').addEventListener('click', () => App.logout());

        const select = document.getElementById('electionContextSelect');
        if (select) {
            select.addEventListener('change', (e) => {
                this.currentElectionId = e.target.value;
                // re-render active tab
                const activeView = document.querySelector('.admin-nav-btn.active').dataset.view;
                if (activeView === 'results') this.renderResults();
                if (activeView === 'candidates') this.renderCandidates();
                if (activeView === 'settings') this.renderSettings();
            });
        }

        const navBtns = document.querySelectorAll('.admin-nav-btn');
        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!this.currentElectionId && btn.dataset.view !== 'settings') {
                    alert('Please create or select an election first.');
                    return;
                }

                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const view = btn.dataset.view;
                if (view === 'results') this.renderResults();
                else if (view === 'candidates') this.renderCandidates();
                else if (view === 'settings') this.renderSettings();
            });
        });
    },

    // ---------------------------------------------------------------------------------
    // RESULTS VIEW (Graphical Analysis)
    // ---------------------------------------------------------------------------------
    renderResults() {
        const contentArea = document.getElementById('adminContentArea');
        const resultsData = Store.getResultsForElection(this.currentElectionId);
        
        if (!resultsData) {
            contentArea.innerHTML = `<div style="text-align:center; padding: 4rem; color: var(--text-tertiary);">Election data not found.</div>`;
            return;
        }

        const elections = Store.getElections();
        const curElec = elections.find(e => e.id === this.currentElectionId);
        const allStudents = Store.getStudents();
        const eligibleStudents = curElec.targetDepartment === 'ALL' 
            ? allStudents 
            : allStudents.filter(s => s.departmentCode === curElec.targetDepartment);
        
        const turnoutPercent = eligibleStudents.length === 0 ? 0 : Math.round((resultsData.totalVotes / eligibleStudents.length) * 100);

        let html = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 2rem;">
                <h3 style="margin: 0;">Graphical Results: ${resultsData.electionName}</h3>
                <div>
                    <span class="badge ${curElec.status === 'active' ? 'badge-success' : 'badge-primary'}">${curElec.status.toUpperCase()}</span>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                <div style="background: rgba(99, 102, 241, 0.05); padding: 1.5rem; border-radius: var(--radius-lg); border: 1px solid rgba(99, 102, 241, 0.2); text-align: center;">
                    <div style="font-size: 2.5rem; font-weight: 700; color: var(--primary-dark);">${resultsData.totalVotes}</div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px;">Total Valid Ballots</div>
                </div>
                <div style="background: rgba(16, 185, 129, 0.05); padding: 1.5rem; border-radius: var(--radius-lg); border: 1px solid rgba(16, 185, 129, 0.2); text-align: center;">
                    <div style="font-size: 2.5rem; font-weight: 700; color: var(--success-color);">${turnoutPercent}%</div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px;">Turnout (${resultsData.totalVotes}/${eligibleStudents.length} Eligible)</div>
                </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 3rem;">
        `;

        Object.values(resultsData.details).forEach(cat => {
            html += `
                <div style="background: white; border-radius: var(--radius-md); padding: 2rem; border: 1px solid var(--border-color);">
                    <h4 style="margin-bottom: 1rem; color: var(--text-primary); text-align: center;">Category: ${cat.name}</h4>
                    
                    <!-- Graphical Bar Chart -->
                    <div class="bar-chart-container">
            `;

            // Sort candidates for chart visualization
            const sortedCands = [...cat.candidates].sort((a,b) => b.voteCount - a.voteCount);
            const highestVotes = sortedCands.length > 0 ? sortedCands[0].voteCount : 0;
            const yAxisMax = Math.max(highestVotes + 2, 5); // give some headroom

            sortedCands.forEach((cand, index) => {
                const heightPercent = (cand.voteCount / yAxisMax) * 100;
                const isWinner = index === 0 && cand.voteCount > 0;
                const barColor = isWinner ? 'var(--success-color)' : 'var(--primary-light)';

                html += `
                    <div class="bar-col">
                        <span class="bar-val">${cand.voteCount}</span>
                        <div class="bar-fill" style="height: 0%; background-color: ${barColor};" data-target-height="${heightPercent}%"></div>
                        <span class="bar-label" title="${cand.name}">
                            ${isWinner ? '<i class="fa-solid fa-crown" style="color:#f59e0b; font-size: 10px;"></i><br>' : ''}
                            ${cand.name.split(' ')[0]} <!-- First name only to fit -->
                        </span>
                    </div>
                `;
            });

            html += `
                    </div>
                    
                    <!-- Exact Output Table -->
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
                        <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-secondary); text-align: left;">
                            <th style="padding: 0.5rem;">Candidate</th>
                            <th style="padding: 0.5rem; text-align: right;">Votes</th>
                            <th style="padding: 0.5rem; text-align: right;">%</th>
                        </tr>
                        ${sortedCands.map((cand, i) => `
                            <tr style="border-bottom: 1px solid var(--border-color); ${i===0 && cand.voteCount > 0 ? 'background: rgba(16, 185, 129, 0.05); font-weight: 600;' : ''}">
                                <td style="padding: 0.75rem 0.5rem;">${cand.name}</td>
                                <td style="padding: 0.75rem 0.5rem; text-align: right;">${cand.voteCount}</td>
                                <td style="padding: 0.75rem 0.5rem; text-align: right;">${cand.percentage}%</td>
                            </tr>
                        `).join('')}
                    </table>
                </div>
            `;
        });

        html += `</div>`;
        contentArea.innerHTML = html;
        
        // Trigger generic animation for charts
        setTimeout(() => {
            const bars = contentArea.querySelectorAll('.bar-fill');
            bars.forEach(bar => {
                bar.style.height = bar.dataset.targetHeight;
            });
        }, 50);
    },

    // ---------------------------------------------------------------------------------
    // CANDIDATE MANAGEMENT (With Base64 Image Upload)
    // ---------------------------------------------------------------------------------
    renderCandidates() {
        const contentArea = document.getElementById('adminContentArea');
        const election = Store.getElections().find(e => e.id === this.currentElectionId);
        const candidates = Store.getCandidates().filter(c => c.electionId === this.currentElectionId);

        let html = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 2rem;">
                <h3 style="margin: 0;">Candidates for ${election.name}</h3>
                <button id="showAddCandidateBtn" class="btn btn-primary btn-sm" style="padding: 0.5rem 1rem;">
                    <i class="fa-solid fa-plus"></i> Add Candidate
                </button>
            </div>
            
            <div id="addCandidateFormContainer" style="display: none; background: rgba(0,0,0,0.02); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); margin-bottom: 2rem;">
                <h4 style="margin-bottom: 1rem;">Add Candidate Entry</h4>
                <form id="addCandidateForm" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: start;">
                    
                    <div class="form-group" style="margin-bottom: 0;">
                        <label class="form-label">Full Name</label>
                        <input type="text" id="newCandName" class="form-control" required placeholder="John Doe">
                    </div>
                    
                    <div class="form-group" style="margin-bottom: 0;">
                        <label class="form-label">Category</label>
                        <select id="newCandCategory" class="form-control" required style="appearance: auto;">
                            ${election.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>

                    <!-- Custom Image Upload -->
                    <div class="form-group" style="grid-column: span 2; margin-bottom: 0;">
                        <label class="form-label">Upload Picture (Optional - max 1MB)</label>
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <input type="file" id="newCandImage" accept="image/jpeg, image/png, image/webp" style="flex: 1; padding: 0.5rem; border: 1px dashed var(--border-color); border-radius: var(--radius-md); background: white;">
                            <img id="imagePreview" src="https://ui-avatars.com/api/?name=Preview&background=e0e7ff" style="width: 50px; height: 50px; border-radius: var(--radius-md); object-fit: cover; border: 1px solid var(--border-color);">
                        </div>
                        <input type="hidden" id="newCandImageBase64" value="">
                        <small style="color: var(--danger-color); display: none;" id="imageErrorText">Image is too large. Keep under 1MB.</small>
                    </div>

                    <div style="grid-column: span 2; display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem;">
                        <button type="button" id="cancelAddBtn" class="btn btn-secondary">Cancel</button>
                        <button type="submit" class="btn btn-primary">Save to Database</button>
                    </div>
                </form>
            </div>

            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="border-bottom: 2px solid var(--border-color); text-align: left; color: var(--text-secondary);">
                        <th style="padding: 1rem 0.5rem;">Candidate Name</th>
                        <th style="padding: 1rem 0.5rem;">Contesting For</th>
                        <th style="padding: 1rem 0.5rem; text-align: right;">Operations</th>
                    </tr>
                </thead>
                <tbody>
        `;

        if (candidates.length === 0) {
            html += `<tr><td colspan="3" style="text-align: center; padding: 2rem; color: var(--text-tertiary);">No candidates found in this election.</td></tr>`;
        } else {
            // Sort by category
            const sortedCandidates = [...candidates].sort((a,b) => a.categoryId.localeCompare(b.categoryId));
            
            sortedCandidates.forEach(cand => {
                const catName = election.categories.find(c => c.id === cand.categoryId)?.name || 'Unknown';
                html += `
                    <tr style="border-bottom: 1px solid var(--border-color);">
                        <td style="padding: 1rem 0.5rem; display: flex; align-items: center; gap: 1rem;">
                            <img src="${cand.imageUrl}" style="width: 48px; height: 48px; border-radius: var(--radius-md); object-fit: cover; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                            <span style="font-weight: 500; font-size: 1.05rem;">${cand.name}</span>
                        </td>
                        <td style="padding: 1rem 0.5rem;">
                            <span class="badge" style="background: rgba(0,0,0,0.05); color: var(--text-primary); border: 1px solid var(--border-color);">${catName}</span>
                        </td>
                        <td style="padding: 1rem 0.5rem; text-align: right;">
                            <button class="btn btn-danger delete-cand-btn" data-id="${cand.id}" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">
                                <i class="fa-solid fa-trash-can"></i> Disqualify
                            </button>
                        </td>
                    </tr>
                `;
            });
        }

        html += `
                </tbody>
            </table>
        `;

        contentArea.innerHTML = html;

        // --- Event Listeners for Candidates ---
        const formContainer = document.getElementById('addCandidateFormContainer');
        const fileInput = document.getElementById('newCandImage');
        const imgPreview = document.getElementById('imagePreview');
        const base64Input = document.getElementById('newCandImageBase64');
        const errText = document.getElementById('imageErrorText');
        const nameInput = document.getElementById('newCandName');
        
        document.getElementById('showAddCandidateBtn').addEventListener('click', () => {
            formContainer.style.display = 'block';
        });
        
        document.getElementById('cancelAddBtn').addEventListener('click', () => {
            formContainer.style.display = 'none';
            document.getElementById('addCandidateForm').reset();
            base64Input.value = '';
            imgPreview.src = 'https://ui-avatars.com/api/?name=Preview';
            errText.style.display = 'none';
        });

        // Dynamic Avatar Preview fallback
        nameInput.addEventListener('input', (e) => {
            if(!base64Input.value) { // Only update UI avatar if no custom image is uploaded
                const n = e.target.value.trim() || 'Preview';
                imgPreview.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(n)}&background=random`;
            }
        });

        // Handle Image File Selection -> Base64
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            errText.style.display = 'none';
            
            if (file) {
                // Check size (< 1MB strictly as LocalStorage is tight - 5MB total)
                if (file.size > 1024 * 1024) {
                    errText.style.display = 'block';
                    fileInput.value = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = (event) => {
                    base64Input.value = event.target.result;
                    imgPreview.src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });

        document.getElementById('addCandidateForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = nameInput.value.trim();
            const categoryId = document.getElementById('newCandCategory').value;
            const imgData = base64Input.value;
            
            if (name && categoryId) {
                try {
                    Store.addCandidate(this.currentElectionId, categoryId, name, imgData);
                    this.renderCandidates();
                } catch(e) {
                    // Catch QuotaExceededError for LocalStorage
                    alert("Failed to save candidate. Note: Browser storage limit might be reached due to large images.");
                    console.error(e);
                }
            }
        });

        const deleteBtns = contentArea.querySelectorAll('.delete-cand-btn');
        deleteBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (confirm('Permanently disqualify and remove this candidate? This cannot be undone.')) {
                    Store.deleteCandidate(btn.dataset.id);
                    this.renderCandidates();
                }
            });
        });
    },

    // ---------------------------------------------------------------------------------
    // ELECTION SETTINGS (Create / Archive)
    // ---------------------------------------------------------------------------------
    renderSettings() {
        const contentArea = document.getElementById('adminContentArea');
        const elections = Store.getElections();
        const depts = Store.getDepartments();

        let html = `
            <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 2rem;">
                <h3 style="margin: 0;">Multi-Election Management</h3>
            </div>
            
            <div class="glass-card" style="background: white; border: 1px solid var(--primary-light); margin-bottom: 2rem; padding: 2rem; box-shadow: var(--shadow-md);">
                <h4 style="margin-bottom: 1.5rem; color: var(--primary-dark);"><i class="fa-solid fa-folder-plus"></i> Create New Election Activity</h4>
                
                <form id="createElectionForm" style="display: flex; flex-direction: column; gap: 1.5rem;">
                    
                    <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem;">
                        <div class="form-group" style="margin: 0;">
                            <label class="form-label">Election Name</label>
                            <input type="text" id="ceName" class="form-control" placeholder="e.g. SRC Executive Election 2027" required>
                        </div>
                        <div class="form-group" style="margin: 0;">
                            <label class="form-label">Target Audience (Dept Code)</label>
                            <select id="ceTarget" class="form-control" style="appearance: auto;">
                                <option value="ALL">Entire School (ALL)</option>
                                ${depts.map(d => `<option value="${d.code}">${d.name} (${d.code})</option>`).join('')}
                            </select>
                        </div>
                    </div>

                    <div class="form-group" style="margin: 0;">
                        <label class="form-label">Election Categories / Roles (Comma separated)</label>
                        <input type="text" id="ceCategories" class="form-control" placeholder="President, Vice President, Secretary, Treasurer" required>
                        <small style="color: var(--text-tertiary); margin-top: 0.25rem; display: block;">Separate each position with a comma.</small>
                    </div>

                    <button type="submit" class="btn btn-primary" style="align-self: flex-start; padding: 0.75rem 2rem;">
                        <i class="fa-solid fa-plus"></i> Initialize Election
                    </button>
                </form>
            </div>

            <h4 style="margin-bottom: 1rem;">Election History & Archive</h4>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="border-bottom: 2px solid var(--border-color); text-align: left; color: var(--text-secondary);">
                        <th style="padding: 1rem 0.5rem;">Election File</th>
                        <th style="padding: 1rem 0.5rem;">Audience</th>
                        <th style="padding: 1rem 0.5rem;">Status</th>
                        <th style="padding: 1rem 0.5rem; text-align: right;">Action</th>
                    </tr>
                </thead>
                <tbody>
        `;

        // Render from newest to oldest loosely
        [...elections].reverse().forEach(elec => {
            html += `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem 0.5rem; font-weight: 500;">
                        ${elec.name}
                        <br><span style="font-size: 0.75rem; color: var(--text-tertiary); font-weight: normal;">${elec.categories.length} categories</span>
                    </td>
                    <td style="padding: 1rem 0.5rem;">
                        <span class="badge" style="background:#e2e8f0; color:#475569;">${elec.targetDepartment}</span>
                    </td>
                    <td style="padding: 1rem 0.5rem;">
                        ${elec.status === 'active' 
                            ? `<span class="badge badge-success"><i class="fa-solid fa-circle-play"></i> ACTIVE</span>` 
                            : `<span class="badge" style="background:var(--danger-color); color:white;"><i class="fa-solid fa-box-archive"></i> ARCHIVED</span>`}
                    </td>
                    <td style="padding: 1rem 0.5rem; text-align: right;">
                        ${elec.status === 'active' ? `
                            <button class="btn btn-secondary archive-elec-btn" data-id="${elec.id}" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; color: var(--danger-color); border-color: rgba(239,68,68,0.3);">
                                <i class="fa-solid fa-box-archive"></i> Archive End Election
                            </button>
                        ` : ''}
                    </td>
                </tr>
            `;
        });

        if(elections.length === 0) {
            html += `<tr><td colspan="4" style="text-align:center; padding: 2rem;">No old elections found.</td></tr>`;
        }

        html += `</tbody></table>`;
        contentArea.innerHTML = html;

        // Form Submit
        document.getElementById('createElectionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('ceName').value.trim();
            const target = document.getElementById('ceTarget').value;
            const catsRaw = document.getElementById('ceCategories').value;

            // Split and clean categories
            const cats = catsRaw.split(',').map(c => c.trim()).filter(c => c.length > 0);

            if (name && cats.length > 0) {
                const newElec = Store.createElection(name, target, cats);
                this.currentElectionId = newElec.id; // Focus on new
                
                // Re-render whole view to grab new select options up top
                this.render(document.querySelector('.app-container > div')); 
                
                // Switch back explicitly to settings view
                document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
                document.querySelector('.admin-nav-btn[data-view="settings"]').classList.add('active');
            } else {
                alert("Please provide valid categories.");
            }
        });

        // Archive Action
        contentArea.querySelectorAll('.archive-elec-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.dataset.id;
                if(confirm("End this election? Students won't be able to vote anymore, but results will be preserved in history.")) {
                    Store.archiveElection(id);
                    // Rerender
                    this.render(document.querySelector('.app-container > div'));
                    // Set tab
                    document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
                    document.querySelector('.admin-nav-btn[data-view="settings"]').classList.add('active');
                }
            });
        });
    }
};
