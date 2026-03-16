import React from 'react';
import { Lock, Mail } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Button, TextInput } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';

export const LoginPage = () => {
  const { session, signIn } = useWorkspace();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (session) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const result = await signIn(email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    }
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#111827_0%,_#1f2937_45%,_#57534e_180%)] lg:grid lg:grid-cols-[1.1fr_0.9fr]">
      <section className="hidden lg:flex flex-col justify-between p-12 text-white">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-sm font-bold text-neutral-900">PF</div>
            <div>
              <p className="text-xl font-bold">Internal HQ</p>
              <p className="text-xs uppercase tracking-[0.22em] text-white/60">Private company dashboard</p>
            </div>
          </div>
          <div className="mt-20 max-w-xl">
            <h1 className="text-6xl font-bold leading-[0.96]">Run internal work from one shared control room.</h1>
            <p className="mt-6 max-w-lg text-lg text-white/70">
              Built for a small in-house team to track projects, tasks, files, and day-to-day updates without extra process overhead.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm text-white/80">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
            <p className="text-3xl font-bold text-white">Private</p>
            <p className="mt-2">Only invited coworkers should have accounts here.</p>
          </div>
          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
            <p className="text-3xl font-bold text-white">Lean</p>
            <p className="mt-2">Designed for a compact team that needs clarity more than ceremony.</p>
          </div>
          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
            <p className="text-3xl font-bold text-white">Live</p>
            <p className="mt-2">Projects, documents, comments, and activity all come from the real workspace.</p>
          </div>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center bg-[#f8f5f1] px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="rounded-[2rem] border border-neutral-200 bg-white p-8 shadow-xl shadow-neutral-900/5">
            <div className="mb-8 lg:hidden">
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-neutral-400">Internal HQ</p>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-neutral-900">Sign in</h2>
              <p className="mt-2 text-sm text-neutral-500">Use your company email and password for the internal dashboard.</p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Email</span>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <TextInput
                    className="rounded-2xl bg-neutral-50 py-3 pl-10 pr-4"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@company.com"
                    required
                  />
                </div>
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Password</span>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <TextInput
                    className="rounded-2xl bg-neutral-50 py-3 pl-10 pr-4"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="........"
                    required
                  />
                </div>
              </label>

              {error ? <p className="rounded-2xl border border-error-text/15 bg-error-bg/60 px-4 py-3 text-sm text-error-text">{error}</p> : null}

              <Button type="submit" variant="primary" className="w-full rounded-2xl py-3 text-sm font-bold" isLoading={loading}>
                Sign In
              </Button>
            </form>

            <p className="mt-6 text-sm text-neutral-500">
              Need an account?{' '}
              <Link to="/signup" className="font-semibold text-neutral-900 underline-offset-4 hover:underline">
                Create your internal login
              </Link>
            </p>
          </div>
        </motion.div>
      </section>
    </div>
  );
};
