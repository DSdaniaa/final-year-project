import SignupForm from '@/components/auth/SignupForm';

export const metadata = {
  title: 'Create Account · SkinVision',
};

export default function SignupPage() {
  return (
    <div className="card-hero w-full animate-fade-up">
      <div className="mb-8 text-center">
        <h1 className="font-display text-4xl italic text-sage-800 md:text-5xl">
          Begin your ritual
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          A few quick details and we'll personalize everything for you.
        </p>
      </div>

      <SignupForm />
    </div>
  );
}
