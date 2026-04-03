"use client";

import UserMenu from "@/components/auth/user-menu";

interface HeaderProps {
  userName: string | null | undefined;
  userEmail: string | null | undefined;
  userImage: string | null | undefined;
}

export default function Header({ userName, userEmail, userImage }: HeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-gray-800">
          Gestión de Archivos Cifrados
        </h1>
      </div>
      <UserMenu
        name={userName}
        email={userEmail}
        image={userImage}
      />
    </header>
  );
}
