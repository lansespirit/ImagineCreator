import { redirect } from 'next/navigation';

export default function AdminHomePage() {
  // Redirect to dashboard by default
  redirect('/dashboard');
}
