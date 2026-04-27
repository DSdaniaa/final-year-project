import LoginForm from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Sign In · SkinVision',
};

export default function LoginPage() {
  return (
    <div className="card-hero w-full animate-fade-up">
      <div className="mb-8 text-center">
        <h1 className="font-display text-4xl italic text-sage-800 md:text-5xl">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Sign in to continue your skincare journey.
        </p>
      </div>

      <LoginForm />
    </div>
  );
}
