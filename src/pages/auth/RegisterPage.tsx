import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowRight } from 'lucide-react';

export function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      await register({ firstName, lastName, email, password });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Title & Subtitle */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-cl-text tracking-tight">Create your account</h2>
        <p className="mt-1.5 text-xs text-cl-text-secondary">
          Join CarbonLens to track your environmental intelligence
        </p>
      </div>

      {/* Form */}
      <form className="flex flex-col gap-4 mt-1" onSubmit={handleSubmit}>
        {error && (
          <div className="p-3 text-xs text-cl-danger bg-cl-danger-soft rounded-[2px] border border-cl-danger/20">
            {error}
          </div>
        )}
        
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-cl-text-secondary uppercase tracking-wider" htmlFor="firstName">
              First name
            </label>
            <input
              id="firstName"
              type="text"
              required
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-cl-bg-alt border border-cl-border rounded-[2px] text-sm text-cl-text placeholder:text-cl-text-muted focus:outline-none focus:border-cl-text focus:bg-cl-surface transition-colors"
              placeholder="First"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-cl-text-secondary uppercase tracking-wider" htmlFor="lastName">
              Last name
            </label>
            <input
              id="lastName"
              type="text"
              required
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-cl-bg-alt border border-cl-border rounded-[2px] text-sm text-cl-text placeholder:text-cl-text-muted focus:outline-none focus:border-cl-text focus:bg-cl-surface transition-colors"
              placeholder="Last"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-cl-text-secondary uppercase tracking-wider" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-cl-bg-alt border border-cl-border rounded-[2px] text-sm text-cl-text placeholder:text-cl-text-muted focus:outline-none focus:border-cl-text focus:bg-cl-surface transition-colors"
            placeholder="you@example.com"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-cl-text-secondary uppercase tracking-wider" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-cl-bg-alt border border-cl-border rounded-[2px] text-sm text-cl-text placeholder:text-cl-text-muted focus:outline-none focus:border-cl-text focus:bg-cl-surface transition-colors"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-[2px] bg-cl-text text-cl-surface text-sm font-semibold hover:bg-black transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? 'Creating...' : 'Create Account'}
          {!isLoading && <ArrowRight className="size-4" />}
        </button>
      </form>

      {/* Footer Link */}
      <div className="text-center pt-2 border-t border-cl-border/50">
        <p className="text-xs text-cl-text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-cl-accent hover:text-cl-accent-hover transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
