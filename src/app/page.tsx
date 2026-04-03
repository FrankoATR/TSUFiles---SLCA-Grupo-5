import Link from "next/link";
import {
  ShieldCheckIcon,
  LockClosedIcon,
  ServerStackIcon,
  CloudIcon,
  UserGroupIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

const features = [
  {
    icon: LockClosedIcon,
    title: "Cifrado AES-256-GCM",
    description:
      "Todos los archivos se cifran antes de almacenarse. Solo tú puedes acceder a tu contenido.",
  },
  {
    icon: ServerStackIcon,
    title: "PostgreSQL + Prisma",
    description:
      "Base de datos robusta con ORM moderno para gestión de metadatos, usuarios y auditoría.",
  },
  {
    icon: CloudIcon,
    title: "MinIO (S3 Compatible)",
    description:
      "Almacenamiento de objetos compatible con S3 para archivos cifrados, escalable y local.",
  },
  {
    icon: UserGroupIcon,
    title: "Google OAuth",
    description:
      "Autenticación segura solo con Google para garantizar trazabilidad individual por usuario.",
  },
  {
    icon: ClockIcon,
    title: "Dashboard Personal",
    description:
      "Resumen personal de espacio usado, actividad reciente y evolución del almacenamiento en los últimos 7 días.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Auditoría Completa",
    description:
      "Registro de cada acción: login, upload, download y eliminación para cumplimiento y trazabilidad.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheckIcon className="w-8 h-8 text-primary-400" />
            <span className="text-xl font-bold text-white tracking-tight">TSUFiles</span>
          </div>
          <Link
            href="/login"
            className="px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Iniciar Sesión
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-900/50 border border-primary-700/50 rounded-full text-primary-300 text-sm mb-8">
          <LockClosedIcon className="w-4 h-4" />
          Cifrado de extremo a extremo
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
          Gestión de Archivos
          <br />
          <span className="text-primary-400">Cifrados y Seguros</span>
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10">
          Plataforma web inspirada en Google Drive para subir, organizar, listar,
          descargar y eliminar archivos con cifrado AES-256-GCM. Combinando
          software libre y propietario para máxima seguridad y funcionalidad.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/login"
            className="px-8 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors text-lg"
          >
            Comenzar Ahora
          </Link>
          <a
            href="#features"
            className="px-8 py-3 text-gray-300 hover:text-white transition-colors text-lg"
          >
            Saber más ↓
          </a>
        </div>
      </section>

      {/* Combo badges */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="flex flex-wrap justify-center gap-3">
          {[
            { label: "Next.js", type: "libre" },
            { label: "TypeScript", type: "libre" },
            { label: "PostgreSQL", type: "libre" },
            { label: "MinIO", type: "libre" },
            { label: "Google OAuth", type: "propietario" },
          ].map((tech) => (
            <span
              key={tech.label}
              className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                tech.type === "libre"
                  ? "bg-green-900/50 text-green-300 border border-green-700/50"
                  : "bg-amber-900/50 text-amber-300 border border-amber-700/50"
              }`}
            >
              {tech.label}
              <span className="ml-1.5 text-xs opacity-75">
                ({tech.type === "libre" ? "Libre" : "Propietario"})
              </span>
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          Características Principales
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 hover:border-primary-500/30 transition-colors"
              >
                <Icon className="w-8 h-8 text-primary-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-400">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            TSUFiles &copy; {new Date().getFullYear()} — Proyecto Full Stack con software libre y propietario
          </p>
        </div>
      </footer>
    </div>
  );
}
