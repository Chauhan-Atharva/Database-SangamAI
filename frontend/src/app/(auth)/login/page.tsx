"use client";
import { useState } from "react";
import { ShieldCheck, Fingerprint, Mail, Lock, ArrowRight, Github } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function LoginPage() {
  const [authMethod, setAuthMethod] = useState<"aadhaar" | "standard">("aadhaar");

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 glass rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl">
        
        {/* Left Side: Branding & Info */}
        <div className="p-12 bg-primary/20 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-accent-saffron via-transparent to-transparent" />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-10 h-10 bg-accent-saffron rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-accent-saffron/20">
                B
              </div>
              <span className="font-bold text-2xl tracking-tighter">BharatSangam AI</span>
            </div>
            
            <h1 className="text-4xl font-bold leading-tight mb-6">
              Sovereign Intelligence <br /> 
              <span className="text-accent-saffron">Fusion & Governance</span>
            </h1>
            <p className="text-slate-400 leading-relaxed max-w-xs">
              Access the national intelligence backbone. Secure, authenticated, and grounded in sovereign data.
            </p>
          </div>

          <div className="relative z-10 pt-12 border-t border-white/5">
            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Authorized Access Only
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed uppercase">
              By logging in, you agree to the National Data Governance Framework and Confidentiality Protocols.
            </p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="p-12 bg-slate-950 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2">Secure Login</h2>
            <p className="text-sm text-slate-400">Choose your preferred authentication method.</p>
          </div>

          {/* Toggle */}
          <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10 mb-8">
            <button 
              onClick={() => setAuthMethod("aadhaar")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                authMethod === "aadhaar" ? "bg-white/10 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Fingerprint className="w-4 h-4" /> Aadhaar
            </button>
            <button 
              onClick={() => setAuthMethod("standard")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                authMethod === "standard" ? "bg-white/10 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Mail className="w-4 h-4" /> Standard
            </button>
          </div>

          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            {authMethod === "aadhaar" ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500 ml-1">Aadhaar Number</label>
                  <div className="relative">
                    <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="XXXX - XXXX - XXXX"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-accent-saffron/50 transition-all tracking-widest"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 text-center">
                  OTP will be sent to your UIDAI registered mobile number.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500 ml-1">Official Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input 
                      type="email" 
                      placeholder="officer@gov.in"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500 ml-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            <button className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-2xl transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-xl shadow-primary/20 group">
              {authMethod === "aadhaar" ? "Verify & Proceed" : "Authenticate Session"}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
             <Link href="/intelligence" className="text-xs text-slate-500 hover:text-white transition-colors">
               Trouble signing in? Contact the Command Center helpdesk.
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
