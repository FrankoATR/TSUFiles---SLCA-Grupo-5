"use client";

import { ShieldCheckIcon } from "@heroicons/react/24/outline";
import { GoogleLoginButton } from "@/components/auth/login-button";

interface LoginFormProps {
  callbackUrl: string;
  error?: string;
}

export default function LoginForm({ callbackUrl, error }: LoginFormProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <ShieldCheckIcon className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">Bienvenido a TSUFiles</h1>
          <p className="text-gray-500 mt-2">
            Inicia sesión para gestionar tus archivos
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-red-700">
            Error al iniciar sesión. Intenta de nuevo.
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <div>
            <GoogleLoginButton callbackUrl={callbackUrl} />
          </div>
          <p className="text-sm text-gray-500 text-center">
            El acceso está habilitado únicamente mediante tu cuenta de Google.
          </p>
        </div>
      </div>
    </div>
  );
}