import React from 'react';
import { Lock, Mail, User } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Button, TextInput } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';

export const SignUpPage = () => {
  const { session, signUp } = useWorkspace();
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  if (session) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const result = await signUp(fullName, email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.message) {
      setMessage(result.message);
    }
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,_#fcfaf7_0%,_#f5f5f4_100%)] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      <section className="flex min-h-screen items-center justify-center px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="rounded-[2rem] border border-neutral-200 bg-white p-8 shadow-xl shadow-neutral-900/5">
            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-neutral-400">Internal HQ</p>
              <h1 className="mt-4 text-3xl font-bold text-neutral-900">Create your internal account</h1>
              <p className="mt-2 text-sm text-neutral-500">Use the invite link from a teammate. This creates your login and profile row, then leaves access pending until an admin approves it.</p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Full name</span>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <TextInput
                    className="rounded-2xl bg-neutral-50 py-3 pl-10 pr-4"
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Alex Rivera"
                    required
                  />
                </div>
              </label>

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
                    placeholder="Minimum 6 characters"
                    minLength={6}
                    required
                  />
                </div>
              </label>

              {error ? <p className="rounded-2xl border border-error-text/15 bg-error-bg/60 px-4 py-3 text-sm text-error-text">{error}</p> : null}
              {message ? <p className="rounded-2xl border border-success-text/15 bg-success-bg/60 px-4 py-3 text-sm text-success-text">{message}</p> : null}

              <Button type="submit" variant="primary" className="w-full rounded-2xl py-3 text-sm font-bold" isLoading={loading}>
                Create Internal Account
              </Button>
            </form>

            <p className="mt-6 text-sm text-neutral-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-neutral-900 underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </section>

      <section className="hidden lg:flex flex-col justify-center bg-neutral-900 px-12 py-20 text-white">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-white/50">Built for internal use</p>
          <h2 className="mt-5 text-6xl font-bold leading-[0.94]">A tighter workspace for the few people who actually run the work.</h2>
          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
              <p className="text-lg font-bold">Projects</p>
              <p className="mt-2 text-sm text-white/70">Track the active internal initiatives without building a heavyweight PM process.</p>
            </div>
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
              <p className="text-lg font-bold">Tasks</p>
              <p className="mt-2 text-sm text-white/70">Keep handoffs visible so a small team can move quickly without status meetings.</p>
            </div>
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
              <p className="text-lg font-bold">Documents</p>
              <p className="mt-2 text-sm text-white/70">Store the files the team actually needs instead of scattering them across chats and drives.</p>
            </div>
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
              <p className="text-lg font-bold">Access</p>
              <p className="mt-2 text-sm text-white/70">Keep signups controlled and promote people only when they need working access.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
