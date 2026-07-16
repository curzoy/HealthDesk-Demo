"use client";

import React from 'react';
import Link from 'next/link';
import { HeartPulse, ArrowLeft } from 'lucide-react';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-slate-50 selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/login" className="flex items-center space-x-2 text-slate-500 hover:text-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium text-sm">Back to Login</span>
          </Link>
          <div className="flex items-center space-x-2">
            <HeartPulse className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-slate-800 text-lg">HealthDesk</span>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 p-8 sm:p-12">
          <div className="mb-10 text-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">Terms of Service</h1>
            <p className="text-slate-500 font-medium">Last Updated: {new Date().toLocaleDateString()}</p>
            <p className="mt-2 text-sm text-slate-400 uppercase tracking-wider font-bold">Developed & Improved by Zagros Solutions Company</p>
          </div>

          <div className="prose prose-slate prose-blue max-w-none prose-headings:font-bold prose-headings:text-slate-800 prose-p:text-slate-600">
            <section className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-3 border-b pb-2">1. Acceptance of Terms</h2>
              <p className="text-slate-600 leading-relaxed">
                By accessing and using the HealthDesk platform, you accept and agree to be bound by the terms and provisions of this agreement. HealthDesk is developed, maintained, and continually improved by Zagros Solutions Company. 
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-3 border-b pb-2">2. Description of Service</h2>
              <p className="text-slate-600 leading-relaxed">
                HealthDesk provides healthcare professionals with tools for patient management, appointment scheduling, and electronic health records. Zagros Solutions Company reserves the right to modify, suspend, or discontinue the service with or without notice at any time.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-3 border-b pb-2">3. User Conduct & Responsibilities</h2>
              <p className="text-slate-600 leading-relaxed mb-3">
                Users are solely responsible for all data, information, and content they upload or input into the system. As a user, you agree to:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-slate-600">
                <li>Maintain the confidentiality of your account credentials.</li>
                <li>Ensure the accuracy of medical and personal data inputted.</li>
                <li>Comply with all applicable local and international healthcare data regulations (e.g., HIPAA).</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-3 border-b pb-2">4. Limitation of Liability</h2>
              <p className="text-slate-600 leading-relaxed">
                In no event shall Zagros Solutions Company be liable for any direct, indirect, incidental, special, or consequential damages resulting from the use or the inability to use the HealthDesk platform.
              </p>
            </section>
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-xs font-bold text-slate-400 tracking-wider uppercase bg-white border-t border-slate-200">
        &copy; {new Date().getFullYear()} Zagros Solutions Company. All Rights Reserved.
      </footer>
    </div>
  );
}
