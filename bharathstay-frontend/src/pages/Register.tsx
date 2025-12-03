//## 🔧 Step 9: Update Register Page to Use Backend API

//### File: `src/pages/Register.tsx` (Updated)

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router';
import { Eye, EyeOff } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirm: z.string().min(6, 'Confirm password is required')
}).refine((vals) => vals.password === vals.confirm, {
  message: 'Passwords do not match',
  path: ['confirm']
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { register: formRegister, handleSubmit, formState: { errors, isValid, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange'
  });

  async function onSubmit(values: RegisterValues) {
    const res = await register(values.name, values.email, values.password);
    if (res.ok) {
      navigate('/');
    } else {
      alert(res.error || 'Registration failed');
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Create account</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <div>
          <label className="block text-sm text-slate-700 mb-1">Name</label>
          <input {...formRegister('name')} type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" />
          {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">Email</label>
          <input {...formRegister('email')} type="email" className="w-full border border-slate-300 rounded-md px-3 py-2" />
          {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">Password</label>
          <div className="relative">
            <input 
              {...formRegister('password')} 
              type={showPassword ? "text" : "password"} 
              className="w-full border border-slate-300 rounded-md px-3 py-2 pr-10" 
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">Confirm Password</label>
          <div className="relative">
            <input 
              {...formRegister('confirm')} 
              type={showConfirm ? "text" : "password"} 
              className="w-full border border-slate-300 rounded-md px-3 py-2 pr-10" 
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
            >
              {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.confirm && <p className="text-red-600 text-sm mt-1">{errors.confirm.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50">
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
    </div>
  );
}
