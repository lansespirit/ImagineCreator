import AuthGuard from '@/components/auth/AuthGuard';
import ProfileForm from '@/components/auth/ProfileForm';

export default function ProfilePage() {
  return (
    <AuthGuard>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <ProfileForm />
        </div>
      </div>
    </AuthGuard>
  );
}
