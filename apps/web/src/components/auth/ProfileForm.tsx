'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';

const profileSchema = z.object({
  firstName: z.string().min(1, '请输入名字'),
  lastName: z.string().min(1, '请输入姓氏'),
  avatar: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfileForm() {
  const { user, updateUser } = useAuthStore();
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      avatar: user?.avatar || '',
    },
  });

  const onSubmit = async (data: ProfileFormData) => {
    try {
      setError('');
      setSuccess('');
      
      const response = await authApi.updateProfile(data);
      
      if (response.success && response.data) {
        updateUser(response.data);
        setSuccess('个人资料更新成功！');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.error || '更新失败');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '更新失败，请重试');
    }
  };

  if (!user) {
    return (
      <Alert>
        <AlertDescription>请先登录</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>个人资料</CardTitle>
        <CardDescription>
          管理您的个人信息
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
          
          {/* Avatar Section */}
          <div className="flex items-center space-x-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={user.avatar} alt={user.fullName} />
              <AvatarFallback className="text-lg">
                {user.firstName[0]}{user.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-medium">{user.fullName}</h3>
              <p className="text-sm text-gray-500">{user.email}</p>
              <p className="text-xs text-gray-400">
                角色: {user.role} | 状态: {user.status}
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">名字</Label>
              <Input
                id="firstName"
                placeholder="请输入名字"
                {...register('firstName')}
              />
              {errors.firstName && (
                <p className="text-sm text-red-500">{errors.firstName.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="lastName">姓氏</Label>
              <Input
                id="lastName"
                placeholder="请输入姓氏"
                {...register('lastName')}
              />
              {errors.lastName && (
                <p className="text-sm text-red-500">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="avatar">头像链接</Label>
            <Input
              id="avatar"
              type="url"
              placeholder="请输入头像图片链接"
              {...register('avatar')}
            />
            {errors.avatar && (
              <p className="text-sm text-red-500">{errors.avatar.message}</p>
            )}
          </div>

          {/* Account Info */}
          <div className="space-y-2">
            <Label>邮箱</Label>
            <Input value={user.email} disabled />
            <p className="text-sm text-gray-500">邮箱地址无法修改</p>
          </div>

          <div className="space-y-2">
            <Label>注册时间</Label>
            <Input 
              value={new Date(user.createdAt).toLocaleDateString('zh-CN')} 
              disabled 
            />
          </div>

          <Button 
            type="submit" 
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? '更新中...' : '更新资料'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}