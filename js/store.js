/**
 * store.js
 * Extended mock data store using LocalStorage to persist state between reloads.
 * Now supports: Multiple elections, departments, and image uploads (base64).
 */

const Store = {
    // Keys used in LocalStorage
    KEYS: {
        ELECTIONS: 'voting_app_elections', // Replaces categories
        STUDENTS: 'voting_app_students',
        CANDIDATES: 'voting_app_candidates', // Bound to election and category
        ADMIN: 'voting_app_admin',
        VOTES: 'voting_app_votes',
        DEPARTMENTS: 'voting_app_departments'
    },

    // Prefix mapping for Departments (e.g. CS -> Computer Science)
    DEPARTMENT_MAPPING: {
        'CS': 'Computer Science',
        'ENG': 'Engineering',
        'BUS': 'Business'
    },

    // Default mock data
    DEFAULT_DATA: {
        departments: [
            { id: 'dept_cs', code: 'CS', name: 'Computer Science' },
            { id: 'dept_eng', code: 'ENG', name: 'Engineering' },
            { id: 'dept_bus', code: 'BUS', name: 'Business' }
        ],
        elections: [
            { 
                id: 'elec_src', 
                name: 'Main SRC Election 2026',
                status: 'active', // 'active', 'archived'
                targetDepartment: 'ALL', // 'ALL' or specific department code like 'CS'
                categories: [
                    { id: 'cat_president', name: 'President' },
                    { id: 'cat_vp', name: 'Vice President' }
                ]
            },
            {
                id: 'elec_cs_dept',
                name: 'CS Departmental Election',
                status: 'active',
                targetDepartment: 'CS',
                categories: [
                    { id: 'cat_cs_rep', name: 'Department Representative' }
                ]
            }
        ],
        candidates: [
            // SRC Candidates 
            { id: 'cand_1', name: 'Alice Johnson', electionId: 'elec_src', categoryId: 'cat_president', imageUrl: 'https://ui-avatars.com/api/?name=Alice+Johnson&background=random' },
            { id: 'cand_2', name: 'Bob Smith', electionId: 'elec_src', categoryId: 'cat_president', imageUrl: 'https://ui-avatars.com/api/?name=Bob+Smith&background=random' },
            { id: 'cand_3', name: 'Charlie Brown', electionId: 'elec_src', categoryId: 'cat_vp', imageUrl: 'https://ui-avatars.com/api/?name=Charlie+Brown&background=random' },
            // CS Candidates
            { id: 'cand_4', name: 'Eve Davis', electionId: 'elec_cs_dept', categoryId: 'cat_cs_rep', imageUrl: 'https://ui-avatars.com/api/?name=Eve+Davis&background=random' }
        ],
        students: [
            // Index number convention: [DEPT_CODE][YEAR][ID] e.g., CS26001
            { indexNumber: 'CS26001', departmentCode: 'CS' },
            { indexNumber: 'ENG26001', departmentCode: 'ENG' },
            { indexNumber: 'BUS26001', departmentCode: 'BUS' }
        ],
        admin: {
            username: 'admin',
            password: 'password123'
        },
        votes: [] // { electionId, indexNumber, selections: { categoryId: candidateId }, timestamp }
    },

    init() {
        if (!localStorage.getItem(this.KEYS.DEPARTMENTS)) localStorage.setItem(this.KEYS.DEPARTMENTS, JSON.stringify(this.DEFAULT_DATA.departments));
        if (!localStorage.getItem(this.KEYS.ELECTIONS)) localStorage.setItem(this.KEYS.ELECTIONS, JSON.stringify(this.DEFAULT_DATA.elections));
        if (!localStorage.getItem(this.KEYS.CANDIDATES)) localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(this.DEFAULT_DATA.candidates));
        if (!localStorage.getItem(this.KEYS.STUDENTS)) localStorage.setItem(this.KEYS.STUDENTS, JSON.stringify(this.DEFAULT_DATA.students));
        if (!localStorage.getItem(this.KEYS.ADMIN)) localStorage.setItem(this.KEYS.ADMIN, JSON.stringify(this.DEFAULT_DATA.admin));
        if (!localStorage.getItem(this.KEYS.VOTES)) localStorage.setItem(this.KEYS.VOTES, JSON.stringify(this.DEFAULT_DATA.votes));
        console.log('Store initialized with multi-election support');
    },

    // --- Core Getters ---
    getElections() { return JSON.parse(localStorage.getItem(this.KEYS.ELECTIONS)); },
    getCandidates() { return JSON.parse(localStorage.getItem(this.KEYS.CANDIDATES)); },
    getStudents() { return JSON.parse(localStorage.getItem(this.KEYS.STUDENTS)); },
    getVotes() { return JSON.parse(localStorage.getItem(this.KEYS.VOTES)); },
    getDepartments() { return JSON.parse(localStorage.getItem(this.KEYS.DEPARTMENTS)); },

    // --- Authentication ---
    authenticateAdmin(username, password) {
        const admin = JSON.parse(localStorage.getItem(this.KEYS.ADMIN));
        if (admin.username === username && admin.password === password) return { success: true };
        return { success: false, message: 'Invalid admin credentials.' };
    },

    authenticateStudent(indexNumber) {
        const _index = indexNumber.toUpperCase();
        // Extract department code from index (assuming letters at the start)
        const match = _index.match(/^[A-Z]+/);
        if (!match) return { success: false, message: 'Invalid Index Number format.' };
        
        const deptCode = match[0];
        const depts = this.getDepartments();
        if (!depts.find(d => d.code === deptCode)) {
            return { success: false, message: `Unrecognized Department Code: ${deptCode}` };
        }

        // Auto-register student on first login for demo purposes
        const students = this.getStudents();
        let student = students.find(s => s.indexNumber === _index);
        if (!student) {
            student = { indexNumber: _index, departmentCode: deptCode };
            students.push(student);
            localStorage.setItem(this.KEYS.STUDENTS, JSON.stringify(students));
        }

        return { success: true, student };
    },

    // --- Student Actions ---
    getAvailableElectionsForStudent(student) {
        const elections = this.getElections();
        const votes = this.getVotes();
        
        return elections.filter(election => {
            // Must be active
            if (election.status !== 'active') return false;
            
            // Must match department (or be ALL)
            if (election.targetDepartment !== 'ALL' && election.targetDepartment !== student.departmentCode) return false;
            
            // Student must not have voted in this election yet
            const hasVoted = votes.some(v => v.electionId === election.id && v.indexNumber === student.indexNumber);
            
            return !hasVoted;
        });
    },

    submitVote(electionId, indexNumber, selections) {
        const votes = this.getVotes();
        
        // Prevent double voting
        if (votes.some(v => v.electionId === electionId && v.indexNumber === indexNumber)) {
            return { success: false, message: 'You have already voted in this election.' };
        }

        votes.push({
            electionId,
            indexNumber,
            selections,
            timestamp: new Date().toISOString()
        });
        
        localStorage.setItem(this.KEYS.VOTES, JSON.stringify(votes));
        return { success: true };
    },

    // --- Admin: Election Management ---
    createElection(name, targetDepartment, categories) {
        const elections = this.getElections();
        const newElec = {
            id: 'elec_' + Date.now(),
            name,
            targetDepartment, // 'ALL' or 'CS' etc
            status: 'active',
            categories: categories.map(c => ({ id: 'cat_' + Date.now() + Math.random(), name: c }))
        };
        elections.push(newElec);
        localStorage.setItem(this.KEYS.ELECTIONS, JSON.stringify(elections));
        return newElec;
    },

    archiveElection(electionId) {
        let elections = this.getElections();
        elections = elections.map(e => {
            if (e.id === electionId) return { ...e, status: 'archived' };
            return e;
        });
        localStorage.setItem(this.KEYS.ELECTIONS, JSON.stringify(elections));
    },

    // --- Admin: Candidate Management (With Base64 Image Support) ---
    addCandidate(electionId, categoryId, name, imageBase64) {
        const candidates = this.getCandidates();
        
        // If imageBase64 is empty, use default avatar
        const imageUrl = imageBase64 || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;

        const newCand = {
            id: 'cand_' + Date.now(),
            electionId,
            categoryId,
            name,
            imageUrl
        };
        
        candidates.push(newCand);
        localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(candidates));
        return newCand;
    },

    deleteCandidate(candidateId) {
        let candidates = this.getCandidates();
        candidates = candidates.filter(c => c.id !== candidateId);
        localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(candidates));
    },

    // --- Admin: Results Engine ---
    getResultsForElection(electionId) {
        const elections = this.getElections();
        const candidates = this.getCandidates();
        const votes = this.getVotes().filter(v => v.electionId === electionId);
        
        const election = elections.find(e => e.id === electionId);
        if (!election) return null;

        const results = {};
        
        // Initialize structure
        election.categories.forEach(cat => {
            results[cat.id] = {
                id: cat.id,
                name: cat.name,
                candidates: candidates.filter(c => c.categoryId === cat.id && c.electionId === electionId).map(c => ({
                    ...c,
                    voteCount: 0
                }))
            };
        });

        // Tally
        votes.forEach(voteRecord => {
            Object.entries(voteRecord.selections).forEach(([categoryId, candidateId]) => {
                const categoryResult = results[categoryId];
                if (categoryResult) {
                    const cand = categoryResult.candidates.find(c => c.id === candidateId);
                    if (cand) cand.voteCount++;
                }
            });
        });

        // Calculate and sort
        const totalVotesCasted = votes.length;
        
        Object.values(results).forEach(cat => {
            let catTotalVotes = 0;
            cat.candidates.forEach(c => { catTotalVotes += c.voteCount; });
            
            cat.candidates.forEach(c => {
                c.percentage = catTotalVotes === 0 ? 0 : Math.round((c.voteCount / catTotalVotes) * 100);
            });
            cat.candidates.sort((a, b) => b.voteCount - a.voteCount);
        });

        return {
            electionName: election.name,
            totalVotes: totalVotesCasted,
            details: results
        };
    }
};

Store.init();
