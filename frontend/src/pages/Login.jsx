import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, BookOpen, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const MotionDiv = motion.div;

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(email, password);
      setTimeout(() => navigate('/'), 200);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="w-full max-w-6xl">
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          className="grid overflow-hidden app-shell lg:grid-cols-[1.05fr_0.95fr]"
        >
          <div className="flex flex-col justify-between bg-slate-900 p-8 text-white sm:p-10 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 opacity-50 blur-3xl animate-pulse-glow" />
            <div className="relative z-10">
              <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white/90">
                <BookOpen className="h-4 w-4" />
                Locker.ai
              </div>
              <h1 className="max-w-md text-4xl font-black tracking-tight sm:text-5xl">
                Welcome back to a cleaner study flow.
              </h1>
              <p className="mt-4 max-w-md text-sm font-medium leading-6 text-slate-300 sm:text-base">
                Turn documents into summaries, concepts, and quick revision material without the chaotic dashboard feeling.
              </p>
            </div>

            <div className="mt-10 space-y-4">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold">
                  <Sparkles className="h-4 w-4" />
                  What feels better now
                </div>
                <ul className="space-y-2 text-sm font-medium text-slate-300">
                  <li>Flatter controls and sharper layout rhythm</li>
                  <li>Cleaner note cards and less visual noise</li>
                  <li>Real settings toggles instead of dead UI</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-10">
            <div className="mb-8">
              <div className="chip mb-4">Sign in</div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900">Welcome back</h2>
              <p className="mt-2 text-sm font-medium text-slate-500">
                Log in to access your intelligent study materials.
              </p>
            </div>

            {error && (
              <MotionDiv
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-6 flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-600"
              >
                <div className="h-1.5 w-1.5 rounded-full bg-red-600"></div>
                {error}
              </MotionDiv>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="flat-label">Email address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flat-input"
                  placeholder="student@university.edu"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="flat-label mb-0">Password</label>
                  <Link to="#" className="text-sm font-semibold text-slate-500 hover:text-slate-900">
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flat-input"
                  placeholder="••••••••"
                />
              </div>

              <div className="pt-2">
                <button type="submit" disabled={isLoading} className="flat-btn-primary w-full">
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <p className="mt-8 text-center text-sm font-medium text-slate-500">
              Don't have an account?{' '}
              <Link to="/signup" className="font-semibold text-slate-900 hover:text-slate-700">
                Create an account
              </Link>
            </p>
          </div>
        </MotionDiv>
      </div>
    </div>
  );
};

export default Login;
