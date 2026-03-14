/**
 * voting.js
 * Student Voting Interface
 * Now allows the student to select an election if multiple are available.
 */

const VotingView = {
    selections: {}, // { categoryId: candidateId }
    currentElection: null, // The currently viewed election

    render(container) {
        this.selections = {};
        this.currentElection = null;
        
        const elections = Store.getAvailableElectionsForStudent(App.state.currentUser);

        if (elections.length === 0) {
            this.renderNoElections(container);
            return;
        }

        if (elections.length === 1) {
            // Auto-select if only one
            this.currentElection = elections[0];
            this.renderVotingInterface(container);
        } else {
            // Let them choose
            this.renderElectionSelector(container, elections);
        }
    },

    renderNoElections(container) {
        container.innerHTML = `
            <div class="glass-card text-center fade-in" style="max-width: 500px; width: 100%; margin: auto; margin-top: 10vh;">
                <div style="font-size: 4rem; color: var(--text-tertiary); margin-bottom: 1rem;">
                    <i class="fa-solid fa-person-booth"></i>
                </div>
                <h2 style="margin-bottom: 1rem;">No Active Elections</h2>
                <p style="color: var(--text-secondary); margin-bottom: 2rem;">
                    There are currently no active elections available for your department (<b>${App.state.currentUser.departmentCode}</b>) that you haven't voted in yet.
                </p>
                <button id="noElecLogoutBtn" class="btn btn-secondary">
                    <i class="fa-solid fa-sign-out-alt"></i> Logout
                </button>
            </div>
        `;
        document.getElementById('noElecLogoutBtn').addEventListener('click', () => App.logout());
    },

    renderElectionSelector(container, elections) {
        const layout = `
            <div style="width: 100%; max-width: 800px; margin: 0 auto; padding-top: 2rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <h2><i class="fa-solid fa-list"></i> Select Election</h2>
                    <button class="btn btn-secondary btn-sm" onclick="App.logout()">Logout</button>
                </div>
                
                <div style="display: grid; gap: 1rem;">
                    ${elections.map(elec => `
                        <div class="glass-card select-elec-card" data-id="${elec.id}" style="padding: 1.5rem; cursor: pointer; transition: all var(--transition-fast);">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <div>
                                    <h3 style="margin-bottom: 0.5rem; color: var(--primary-dark);">${elec.name}</h3>
                                    <span class="badge badge-primary">Target: ${elec.targetDepartment}</span>
                                </div>
                                <i class="fa-solid fa-chevron-right" style="color: var(--text-tertiary);"></i>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        container.innerHTML = layout;

        // Hover effect style
        const style = document.createElement('style');
        style.textContent = `
            .select-elec-card:hover { transform: translateY(-3px); border-color: var(--primary-color); box-shadow: var(--shadow-md); }
        `;
        container.appendChild(style);

        container.querySelectorAll('.select-elec-card').forEach(card => {
            card.addEventListener('click', () => {
                this.currentElection = elections.find(e => e.id === card.dataset.id);
                this.renderVotingInterface(container);
            });
        });
    },

    renderVotingInterface(container) {
        // Safe check
        if (!this.currentElection) return;

        const categories = this.currentElection.categories;
        const allCandidates = Store.getCandidates().filter(c => c.electionId === this.currentElection.id);

        const layout = `
            <div class="fade-in" style="width: 100%; max-width: 1000px; margin: 0 auto; padding-bottom: 4rem;">
                <div style="display: flex; flex-wrap: wrap; gap: 1rem; justify-content: space-between; align-items: center; margin-bottom: 2rem; background: var(--glass-bg); backdrop-filter: var(--glass-blur); padding: 1rem 2rem; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); border: 1px solid var(--glass-border);">
                    <div>
                        <h2 style="color: var(--primary-dark); margin-bottom: 0.25rem;">${this.currentElection.name}</h2>
                        <span class="badge badge-primary"><i class="fa-solid fa-id-card"></i> ${App.state.currentUser.indexNumber}</span>
                        <span class="badge badge-success"><i class="fa-solid fa-building"></i> ${App.state.currentUser.departmentCode}</span>
                    </div>
                    <div style="display: flex; gap: 0.5rem;">
                        <button id="backElecBtn" class="btn btn-secondary btn-sm" style="display: ${Store.getAvailableElectionsForStudent(App.state.currentUser).length > 1 ? 'inline-flex' : 'none'}">
                            <i class="fa-solid fa-arrow-left"></i> Back
                        </button>
                        <button id="logoutBtn" class="btn btn-secondary btn-sm">
                            <i class="fa-solid fa-sign-out-alt"></i> Logout
                        </button>
                    </div>
                </div>

                <div id="votingError" style="display: none; padding: 1rem; border-radius: var(--radius-md); background-color: rgba(239, 68, 68, 0.1); color: var(--danger-color); margin-bottom: 2rem; text-align: center; font-weight: 500;">
                </div>

                <div id="categoriesContainer">
                    ${categories.map(cat => this.renderCategory(cat, allCandidates)).join('')}
                </div>

                <div class="glass-card" style="position: sticky; bottom: 20px; z-index: 10; display: flex; justify-content: space-between; align-items: center; padding: 1.5rem 2rem; margin-top: 3rem;">
                    <div>
                        <h3 style="margin-bottom: 0.25rem;">Ready to Submit?</h3>
                        <p style="color: var(--text-secondary); font-size: 0.875rem;" id="selectionStatus">
                            You have selected 0 out of ${categories.length} categories.
                        </p>
                    </div>
                    <button id="submitVoteBtn" class="btn btn-primary" style="padding: 1rem 2rem; font-size: 1.1rem; border-radius: var(--radius-full);" disabled>
                        Submit Vote <i class="fa-solid fa-check-circle"></i>
                    </button>
                </div>
            </div>
        `;

        container.innerHTML = layout;
        this.bindEvents(categories.length);
    },

    renderCategory(category, electionCandidates) {
        const catCandidates = electionCandidates.filter(c => c.categoryId === category.id);
        
        if (catCandidates.length === 0) {
            return `
                <div class="category-block mb-6" data-category="${category.id}">
                    <h3 style="margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid var(--primary-light); display: inline-block;">
                        ${category.name}
                    </h3>
                    <div style="padding: 2rem; text-align: center; background: rgba(0,0,0,0.02); border-radius: var(--radius-md); border: 1px dashed var(--border-color); color: var(--text-tertiary);">
                        No candidates registered for this category yet.
                    </div>
                </div>
            `;
        }

        return `
            <div class="category-block mb-6" data-category="${category.id}">
                <h3 style="margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid var(--primary-light); display: inline-block;">
                    ${category.name}
                </h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem;">
                    ${catCandidates.map(cand => `
                        <div class="candidate-card" data-candidate="${cand.id}" data-category="${category.id}" style="
                            background: white; 
                            border-radius: var(--radius-lg); 
                            overflow: hidden; 
                            box-shadow: var(--shadow-sm); 
                            transition: all var(--transition-normal); 
                            cursor: pointer; 
                            border: 2px solid transparent;
                            display: flex;
                            align-items: center;
                            padding: 1.5rem;
                            gap: 1rem;
                        ">
                            <img src="${cand.imageUrl}" alt="${cand.name}" style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid var(--border-color);">
                            <div style="flex: 1;">
                                <h4 style="font-size: 1.1rem; margin-bottom: 0.25rem;">${cand.name}</h4>
                                <div class="selection-indicator" style="
                                    display: inline-flex;
                                    align-items: center;
                                    gap: 0.5rem;
                                    font-size: 0.875rem;
                                    color: var(--text-tertiary);
                                    transition: color var(--transition-fast);
                                ">
                                    <i class="fa-regular fa-circle indicator-icon"></i> <span class="indicator-text">Tap to select</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },

    bindEvents(totalCategories) {
        document.getElementById('logoutBtn').addEventListener('click', () => App.logout());
        
        const backBtn = document.getElementById('backElecBtn');
        if(backBtn) {
            backBtn.addEventListener('click', () => {
                this.render(document.querySelector('.app-container > div'));
            });
        }

        const submitBtn = document.getElementById('submitVoteBtn');
        const statusText = document.getElementById('selectionStatus');
        const errorBox = document.getElementById('votingError');

        const cards = document.querySelectorAll('.candidate-card');
        
        // Count how many valid categories to select from
        // If a category has no candidates, we skip it in the count
        let requiredSelects = 0;
        this.currentElection.categories.forEach(cat => {
            const hasCands = Store.getCandidates().some(c => c.electionId === this.currentElection.id && c.categoryId === cat.id);
            if(hasCands) requiredSelects++;
        });

        if (requiredSelects === 0) {
            statusText.textContent = "No valid categories to vote for.";
            submitBtn.disabled = true;
            return; // No candidates anywhere
        }

        const updateStatus = () => {
            const selectedCount = Object.keys(this.selections).length;
            statusText.textContent = `You have selected ${selectedCount} out of ${requiredSelects} categories.`;
            
            if (selectedCount === requiredSelects) {
                submitBtn.disabled = false;
                submitBtn.classList.add('pulse-animation');
            } else {
                submitBtn.disabled = true;
                submitBtn.classList.remove('pulse-animation');
            }
        };

        updateStatus(); // Initial call

        cards.forEach(card => {
            card.addEventListener('click', () => {
                const categoryId = card.dataset.category;
                const candidateId = card.dataset.candidate;
                
                if (this.selections[categoryId] === candidateId) {
                    delete this.selections[categoryId];
                    this.updateCardUI(card, false);
                } else {
                    const previousCard = document.querySelector(`.candidate-card[data-category="${categoryId}"].selected`);
                    if (previousCard) this.updateCardUI(previousCard, false);
                    
                    this.selections[categoryId] = candidateId;
                    this.updateCardUI(card, true);
                }
                
                updateStatus();
            });
        });

        submitBtn.addEventListener('click', () => {
            const result = Store.submitVote(this.currentElection.id, App.state.currentUser.indexNumber, this.selections);
            if (result.success) {
                this.renderSuccess(document.querySelector('.app-container > div'));
            } else {
                errorBox.textContent = result.message;
                errorBox.style.display = 'block';
                window.scrollTo(0,0);
            }
        });
    },

    updateCardUI(card, isSelected) {
        const icon = card.querySelector('.indicator-icon');
        const text = card.querySelector('.indicator-text');
        
        if (isSelected) {
            card.classList.add('selected');
            card.style.borderColor = 'var(--primary-color)';
            card.style.backgroundColor = 'rgba(99, 102, 241, 0.05)';
            card.style.transform = 'translateY(-2px)';
            card.style.boxShadow = '0 10px 15px -3px rgba(99, 102, 241, 0.2)';
            
            icon.className = 'fa-solid fa-check-circle indicator-icon';
            icon.style.color = 'var(--primary-color)';
            text.textContent = 'Selected';
            text.style.color = 'var(--primary-color)';
            text.style.fontWeight = '600';
        } else {
            card.classList.remove('selected');
            card.style.borderColor = 'transparent';
            card.style.backgroundColor = 'white';
            card.style.transform = 'none';
            card.style.boxShadow = 'var(--shadow-sm)';
            
            icon.className = 'fa-regular fa-circle indicator-icon';
            icon.style.color = '';
            text.textContent = 'Tap to select';
            text.style.color = '';
            text.style.fontWeight = 'normal';
        }
    },

    renderSuccess(container) {
        container.innerHTML = `
            <div class="glass-card text-center fade-in" style="max-width: 500px; width: 100%; margin: auto; margin-top: 10vh;">
                <div style="font-size: 4rem; color: var(--success-color); margin-bottom: 1rem;">
                    <i class="fa-solid fa-clipboard-check"></i>
                </div>
                <h2 style="margin-bottom: 1rem;">Vote Submitted Successfully!</h2>
                <p style="color: var(--text-secondary); margin-bottom: 2rem;">
                    Thank you, <strong>${App.state.currentUser.indexNumber}</strong>. Your vote for <b>${this.currentElection.name}</b> has been securely recorded.
                </p>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button id="successBackBtn" class="btn btn-secondary">
                        <i class="fa-solid fa-list"></i> View Other Elections
                    </button>
                    <button id="successLogoutBtn" class="btn btn-primary">
                         <i class="fa-solid fa-sign-out-alt"></i> Logout
                    </button>
                </div>
            </div>
        `;

        document.getElementById('successLogoutBtn').addEventListener('click', () => App.logout());
        document.getElementById('successBackBtn').addEventListener('click', () => {
             // Go back to election selector or logout if none left
             const pending = Store.getAvailableElectionsForStudent(App.state.currentUser);
             if (pending.length > 0) {
                 this.render(container);
             } else {
                 App.logout();
             }
        });
    }
};
