import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Loader2, Sparkles, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const MotionDiv = motion.div;

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setIsLoading(true);

    try {
      await signup(name, email, password);
      setTimeout(() => navigate('/'), 200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create an account');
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
          className="grid overflow-hidden app-shell lg:grid-cols-[0.98fr_1.02fr]"
        >
          <div className="bg-stone-100 p-8 sm:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-purple-400/20 rounded-full blur-[100px] animate-fade-in" />
            <div className="chip mb-4">
              <Zap className="h-3.5 w-3.5" />
              Create workspace
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
              Give your notes a more finished home.
            </h1>
            <p className="mt-4 max-w-md text-sm font-medium leading-6 text-slate-500 sm:text-base">
              Upload lecture notes, pull out the signal, and keep your material organized in something that actually feels like a product.
            </p>

            <div className="mt-8 space-y-3">
              <div className="rounded-[22px] bg-white p-4 shadow-sm">
                <p className="text-sm font-bold text-slate-900">AI summary extraction</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Fast summaries, concept tags, and searchable notes.</p>
              </div>
              <div className="rounded-[22px] bg-white p-4 shadow-sm">
                <p className="text-sm font-bold text-slate-900">Cleaner controls</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Sharper buttons, flatter surfaces, less template energy.</p>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-10">
            <div className="mb-8">
              <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-slate-900 p-3 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900">Create an account</h2>
              <p className="mt-2 text-sm font-medium text-slate-500">
                Start transforming your documents today.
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="flat-label">Full name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flat-input"
                  placeholder="Jane Doe"
                />
              </div>

              <div>
                <label className="flat-label">Email address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flat-input"
                  placeholder="you@university.edu"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flat-label">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flat-input"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="flat-label">Confirm</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="flat-input"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button type="submit" disabled={isLoading} className="flat-btn-primary w-full">
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <p className="mt-8 text-center text-sm font-medium text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-slate-900 hover:text-slate-700">
                Log in
              </Link>
            </p>
          </div>
        </MotionDiv>
      </div>
    </div>
  );
};

export default Signup;
