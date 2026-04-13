import { useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const LoginSuccess = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useContext(AuthContext);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const token = queryParams.get("token");
        if (token) {
            login(token);  // This sets the state in AuthContext correctly
            navigate("/builder"); 
        } else {
            navigate("/"); 
        }
    }, [location, navigate, login]);

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white text-2xl font-black">
            Verifying Authentication... 🔒
        </div>
    );
};

export default LoginSuccess;
