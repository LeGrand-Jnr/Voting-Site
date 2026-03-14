/**
 * login.js
 * Handles Student and Admin Login UI.
 * Upgraded to reflect explicit index number formatting for Departments.
 */

const LoginView = {
    render(container) {
        const layout = `
            <div class="login-container glass-card" style="max-width: 450px; width: 100%; margin: auto; margin-top: 5vh;">
                <div class="text-center mb-6">
                    <div style="font-size: 3rem; color: var(--primary-color); margin-bottom: 0.5rem;">
                        <i class="fa-solid fa-vote-yea"></i>
                    </div>
                    <h2 style="font-size: 1.5rem; color: var(--text-primary);">Student Election System</h2>
                    <p style="color: var(--text-tertiary); font-size: 0.9rem;">Cast your vote safely and securely</p>
                </div>
                
                <!-- Tab Selector -->
                <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem; background: rgba(0,0,0,0.05); padding: 0.25rem; border-radius: var(--radius-lg);">
                    <button class="tab-btn active" id="tabStudent" style="flex: 1; padding: 0.5rem; border-radius: var(--radius-md); font-weight: 600; font-size: 0.9rem; background: white; box-shadow: var(--shadow-sm); color: var(--primary-color);">Voter Log In</button>
                    <button class="tab-btn" id="tabAdmin" style="flex: 1; padding: 0.5rem; border-radius: var(--radius-md); font-weight: 500; font-size: 0.9rem; background: transparent; color: var(--text-secondary);">Election Control</button>
                </div>

                <!-- Alert Message -->
                <div id="loginAlert" style="display: none; padding: 0.75rem; border-radius: var(--radius-md); background-color: rgba(239, 68, 68, 0.1); color: var(--danger-color); font-size: 0.875rem; margin-bottom: 1rem; text-align: center;">
                </div>

                <!-- Forms Container -->
                <div id="formsContainer" style="position: relative; min-height: 220px;">
                    <!-- Student Form -->
                    <form id="studentLoginForm" style="width: 100%; transition: opacity var(--transition-normal);">
                        <div class="form-group">
                            <label class="form-label" for="indexNumber">
                                Student Index Number
                            </label>
                            <input type="text" id="indexNumber" class="form-control" placeholder="e.g. CS26001, ENG26002" required autocomplete="off" style="text-transform: uppercase;">
                            <small style="color: var(--text-tertiary); margin-top: 0.5rem; display: block;">
                                Start with your department code (CS, ENG, BUS)
                            </small>
                        </div>
                        <button type="submit" class="btn btn-primary w-full" style="font-size: 1.1rem; padding: 0.8rem;">
                            Enter Voting Booth <i class="fa-solid fa-arrow-right"></i>
                        </button>
                    </form>

                    <!-- Admin Form -->
                    <form id="adminLoginForm" style="width: 100%; position: absolute; top:0; left:0; opacity: 0; pointer-events: none; transition: opacity var(--transition-normal);">
                        <div class="form-group">
                            <label class="form-label" for="adminUsername">Administrator Username</label>
                            <input type="text" id="adminUsername" class="form-control" placeholder="admin" required autocomplete="username">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="adminPassword">Master Password</label>
                            <input type="password" id="adminPassword" class="form-control" placeholder="password123" required autocomplete="current-password">
                        </div>
                        <button type="submit" class="btn w-full" style="background-color: var(--text-primary); color: white; font-size: 1.1rem; padding: 0.8rem; border-radius: var(--radius-md);">
                            Access Dashboard <i class="fa-solid fa-shield-halved"></i>
                        </button>
                    </form>
                </div>
                
                <!-- Demo Hints -->
                <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px dashed var(--border-color); text-align: center; font-size: 0.8rem; color: var(--text-tertiary);">
                    <p style="margin-bottom: 0.5rem;"><strong>Demo Credentials</strong></p>
                    <p>Computer Science: <code style="background: #f1f5f9; padding: 2px 4px; border-radius: 4px;">CS26001</code></p>
                    <p>Engineering: <code style="background: #f1f5f9; padding: 2px 4px; border-radius: 4px;">ENG26001</code></p>
                    <p style="margin-top: 0.5rem;">Admin: <code style="background: #f1f5f9; padding: 2px 4px; border-radius: 4px;">admin / password123</code></p>
                </div>
            </div>
        `;
        
        container.innerHTML = layout;

        this.bindEvents();
    },

    bindEvents() {
        const studentTab = document.getElementById('tabStudent');
        const adminTab = document.getElementById('tabAdmin');
        const studentForm = document.getElementById('studentLoginForm');
        const adminForm = document.getElementById('adminLoginForm');
        const loginAlert = document.getElementById('loginAlert');

        const showAlert = (message) => {
            loginAlert.textContent = message;
            loginAlert.style.display = 'block';
            loginAlert.style.transform = 'translate(-5px, 0)';
            setTimeout(() => loginAlert.style.transform = 'translate(5px, 0)', 100);
            setTimeout(() => loginAlert.style.transform = 'translate(0, 0)', 200);
        };

        const hideAlert = () => loginAlert.style.display = 'none';

        // Tab Switching
        studentTab.addEventListener('click', () => {
            hideAlert();
            studentTab.classList.add('active');
            studentTab.style.background = 'white';
            studentTab.style.boxShadow = 'var(--shadow-sm)';
            studentTab.style.color = 'var(--primary-color)';
            studentTab.style.fontWeight = '600';
            
            adminTab.classList.remove('active');
            adminTab.style.background = 'transparent';
            adminTab.style.boxShadow = 'none';
            adminTab.style.color = 'var(--text-secondary)';
            adminTab.style.fontWeight = '500';

            studentForm.style.opacity = '1';
            studentForm.style.pointerEvents = 'auto';
            
            adminForm.style.opacity = '0';
            adminForm.style.pointerEvents = 'none';
        });

        adminTab.addEventListener('click', () => {
            hideAlert();
            adminTab.classList.add('active');
            adminTab.style.background = 'white';
            adminTab.style.boxShadow = 'var(--shadow-sm)';
            adminTab.style.color = 'var(--text-primary)';
            adminTab.style.fontWeight = '600';
            
            studentTab.classList.remove('active');
            studentTab.style.background = 'transparent';
            studentTab.style.boxShadow = 'none';
            studentTab.style.color = 'var(--text-secondary)';
            studentTab.style.fontWeight = '500';

            adminForm.style.opacity = '1';
            adminForm.style.pointerEvents = 'auto';
            
            studentForm.style.opacity = '0';
            studentForm.style.pointerEvents = 'none';
        });

        // Form Submissions
        studentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            hideAlert();
            const indexNumber = document.getElementById('indexNumber').value.trim().toUpperCase();
            
            const result = Store.authenticateStudent(indexNumber);
            if (result.success) {
                App.login({
                    type: 'student',
                    indexNumber: result.student.indexNumber,
                    departmentCode: result.student.departmentCode
                });
            } else {
                showAlert(result.message);
            }
        });

        adminForm.addEventListener('submit', (e) => {
            e.preventDefault();
            hideAlert();
            const username = document.getElementById('adminUsername').value.trim();
            const password = document.getElementById('adminPassword').value;
            
            const result = Store.authenticateAdmin(username, password);
            if (result.success) {
                App.login({
                    type: 'admin',
                    username: username
                });
            } else {
                showAlert(result.message);
            }
        });
    }
};
