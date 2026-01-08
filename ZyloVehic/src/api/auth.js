import api from './api.js'; // Assuming this is your Axios instance

 export const register = (userData) => {
    // Fixed path: added '/auth' and removed trailing slash
    return api.post('/auth/register', userData);
}

export const login = (credentials) => {
    return api.post('/auth/login', credentials);
}

export const reset = (credentials) => {
    return api.post('/auth/reset-password', credentials);
}

// Logout is usually client-side only for JWT
export const logout = () => {
    // 1. Clear Local Storage
    localStorage.removeItem('zylo_token');
    localStorage.removeItem('zylo_user');
    localStorage.removeItem('zylo_tenant_db');
    
    // 2. Optional: Redirect user (though usually handled in the React component)
    // window.location.href = '/login'; 
    
    // Note: No 'return api.post' needed unless you are blacklisting tokens on server
}

