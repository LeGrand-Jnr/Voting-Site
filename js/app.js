/**
 * app.js
 * Main Application Controller for routing and global state
 */

const App = {
    state: {
        currentUser: null, // { type: 'student' | 'admin', data: {...} }
        currentRoute: 'login' // 'login' | 'voting' | 'admin'
    },
    
    container: null,

    init() {
        this.container = document.getElementById('app');
        
        // Check for existing session in memory or localStorage (simplified for demo)
        const session = sessionStorage.getItem('voting_current_session');
        if (session) {
            this.state.currentUser = JSON.parse(session);
            this.state.currentRoute = this.state.currentUser.type === 'admin' ? 'admin' : 'voting';
        }

        this.render();
    },

    login(userObj) {
        this.state.currentUser = userObj;
        sessionStorage.setItem('voting_current_session', JSON.stringify(userObj));
        
        if (userObj.type === 'admin') {
            this.navigate('admin');
        } else {
            this.navigate('voting');
        }
    },

    logout() {
        this.state.currentUser = null;
        sessionStorage.removeItem('voting_current_session');
        this.navigate('login');
    },

    navigate(route) {
        this.state.currentRoute = route;
        this.render();
    },

    // Simple router
    render() {
        // Clear container
        this.container.innerHTML = '';
        
        // Add animated fade-in transition
        const wrap = document.createElement('div');
        wrap.className = 'fade-in';
        wrap.style.width = '100%';
        wrap.style.display = 'flex';
        wrap.style.flexDirection = 'column';
        wrap.style.alignItems = 'center';
        wrap.style.minHeight = '100vh';
        wrap.style.padding = '2rem 1rem';
        
        this.container.appendChild(wrap);

        switch(this.state.currentRoute) {
            case 'login':
                LoginView.render(wrap);
                break;
            case 'voting':
                if (!this.state.currentUser || this.state.currentUser.type !== 'student') {
                    this.navigate('login');
                    return;
                }
                VotingView.render(wrap);
                break;
            case 'admin':
                if (!this.state.currentUser || this.state.currentUser.type !== 'admin') {
                    this.navigate('login');
                    return;
                }
                AdminView.render(wrap);
                break;
            default:
                LoginView.render(wrap);
                break;
        }
    }
};

// Start app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
