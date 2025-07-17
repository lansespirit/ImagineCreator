import Link from 'next/link';
import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">ImagineCreator</h1>
          <p className="text-gray-600 mt-2">AI驱动的智能图像创作平台</p>
        </div>
        
        <LoginForm />
        
        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            还没有账户？{' '}
            <Link href="/register" className="text-blue-600 hover:underline">
              立即注册
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}