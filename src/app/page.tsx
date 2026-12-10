import { ArrowRight, Lock, Smartphone } from "lucide-react";
import Link from "next/link";

export default function PublicPlaceholderPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-8 shadow-xs space-y-6 text-center">
        <div className="mx-auto h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
          <Smartphone className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-slate-900">
            SPK Pemilihan Smartphone Bagi Mahasiswa
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Halaman rekomendasi pengguna publik sedang dikembangkan secara
            terpisah dan terhubung ke API{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-800">
              /api/public/*
            </code>
            .
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600">
          Pengelola sistem dapat masuk melalui panel admin untuk mengelola
          kriteria, alternatif smartphone, responden kuesioner, dan akun admin.
        </div>

        <div className="flex justify-center">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <Lock className="h-4 w-4" />
            <span>Buka Dashboard Admin</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
