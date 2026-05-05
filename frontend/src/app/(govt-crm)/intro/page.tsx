'use client'

import { useState } from 'react'
import { Typewriter } from '@/components/govt-crm/Typewriter'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

export default function IntroPage() {
  const router = useRouter()
  const [showContent, setShowContent] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Background patterns */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-orange-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="max-w-4xl w-full">
          {/* Logo & Header */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center font-bold text-lg">
                ಭ
              </div>
              <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                SangamAI
              </h1>
            </div>
            <p className="text-slate-400 text-lg">Government Intelligence & Governance Platform</p>
          </div>

          {/* Main Typewriter Content */}
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8 mb-12 min-h-96">
            <div className="space-y-6 text-lg leading-relaxed">
              <p>
                <span className="text-orange-400 font-semibold">Unified Intelligence Platform</span> for India's Governance
                <br />
                <Typewriter
                  text=" — Integrating news ontologies, policy analytics, and decision support."
                  speed={40}
                  delay={500}
                  onComplete={() => setShowContent(true)}
                />
              </p>

              {showContent && (
                <div className="space-y-4 animate-fade-in">
                  <div className="border-l-2 border-orange-400 pl-4">
                    <h3 className="text-orange-400 font-semibold mb-2">📊 Core Capabilities</h3>
                    <ul className="space-y-2 text-slate-300">
                      <li>✓ India News Ontology Graph — Real-time entity & relationship mapping</li>
                      <li>✓ Governance Intelligence — Policy analysis, compliance tracking, risk assessment</li>
                      <li>✓ Sentiment & Trend Analysis — Public opinion, emerging issues, regional dynamics</li>
                      <li>✓ Quantum-Enhanced Processing — Fast-track analysis for high-complexity datasets</li>
                    </ul>
                  </div>

                  <div className="border-l-2 border-blue-400 pl-4">
                    <h3 className="text-blue-400 font-semibold mb-2">🗂️ Data Artifacts</h3>
                    <ul className="space-y-2 text-slate-300">
                      <li>📈 Entities — 15,000+ people, organizations, events, topics, locations</li>
                      <li>🔗 Relationships — 50,000+ verified connections and hierarchies</li>
                      <li>📰 News Coverage — 300 days rolling window, 300+ sources monitored</li>
                      <li>⏱️ Temporal Analytics — Trends, seasonality, predictive indicators</li>
                    </ul>
                  </div>

                  <div className="border-l-2 border-green-400 pl-4">
                    <h3 className="text-green-400 font-semibold mb-2">🎯 Government CRM Features</h3>
                    <ul className="space-y-2 text-slate-300">
                      <li>📋 Complaint Management — Intake, routing, resolution tracking</li>
                      <li>📜 Scheme Administration — Eligibility mapping, beneficiary analytics</li>
                      <li>🗺️ Regional Intelligence — State-level sentiments, local events, geographic patterns</li>
                      <li>🔔 Alert System — Critical events, emerging risks, policy impacts</li>
                    </ul>
                  </div>

                  <div className="border-l-2 border-yellow-400 pl-4">
                    <h3 className="text-yellow-400 font-semibold mb-2">🔐 Security & Compliance</h3>
                    <ul className="space-y-2 text-slate-300">
                      <li>End-to-end encryption for sensitive data</li>
                      <li>Role-based access control (Admin, Analyst, Officer)</li>
                      <li>Audit logs for all government user actions</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* CTA Buttons */}
          {showContent && (
            <div className="flex gap-4 justify-center animate-fade-in">
              <button
                onClick={() => router.push('/govt-crm/login')}
                className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg font-semibold flex items-center gap-2 transition-all transform hover:scale-105"
              >
                Access Dashboard <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-8 py-3 border border-slate-600 hover:border-slate-500 rounded-lg font-semibold transition-colors"
              >
                View Intelligence Dashboard
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="text-center text-slate-500 text-sm mt-16">
            <p>Made in India • Powered by Quantum Intelligence</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
