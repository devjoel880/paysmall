import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const Login = () => {
  const { user, loginAsStaff, loginAsPatient } = useAuth();

  if (user) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="glass-card w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-brand-700">PaySmall</h1>
          <p className="text-slate-500 mt-2">Healthcare Financing Simplified</p>
        </div>
        
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input type="email" disabled placeholder="admin@paysmall.com" className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input type="password" disabled placeholder="••••••••" className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none" />
          </div>
          <button disabled className="w-full bg-slate-400 text-white py-2.5 rounded-xl font-medium cursor-not-allowed">
            Login (Disabled)
          </button>
        </form>

        <div className="mt-8 relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
          <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-slate-500">Demo Access</span></div>
        </div>

        <div className="mt-6 space-y-3">
          <button onClick={loginAsStaff} className="w-full border-2 border-brand-500 text-brand-700 hover:bg-brand-50 py-2.5 rounded-xl font-medium transition-colors">
            Login as Staff
          </button>
          <button onClick={loginAsPatient} className="w-full border-2 border-brand-500 text-brand-700 hover:bg-brand-50 py-2.5 rounded-xl font-medium transition-colors">
            Login as Patient
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
