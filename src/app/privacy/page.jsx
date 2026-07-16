"use client";

import React from 'react';
import Link from 'next/link';
import { HeartPulse, ArrowLeft } from 'lucide-react';

export default function PrivacyPolicy() {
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
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">Privacy Policy</h1>
            <p className="text-slate-500 font-medium">Last Updated: {new Date().toLocaleDateString()}</p>
            <p className="mt-2 text-sm text-slate-400 uppercase tracking-wider font-bold">Developed & Improved by Zagros Solutions Company</p>
          </div>

          <div className="prose prose-slate prose-blue max-w-none prose-headings:font-bold prose-headings:text-slate-800 prose-p:text-slate-600">
            <section className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-3 border-b pb-2">1. Introduction</h2>
              <p className="text-slate-600 leading-relaxed">
                At Zagros Solutions Company, we respect the privacy of our users and are committed to protecting it through our compliance with this policy. This Privacy Policy governs your access to and use of the HealthDesk system, including any content, functionality, and services offered on or through it.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-3 border-b pb-2">2. Data Collection & Usage</h2>
              <p className="text-slate-600 leading-relaxed mb-3">
                HealthDesk collects information to provide better services to its users and client healthcare organizations. The information we collect includes:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-slate-600">
                <li><strong>Identity Data:</strong> Names, usernames, or similar identifiers.</li>
                <li><strong>Contact Data:</strong> Email addresses and telephone numbers.</li>
                <li><strong>Health Data:</strong> Medical records, vital signs, and diagnostic data strictly as inputted by authorized healthcare professionals.</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-3 border-b pb-2">3. Data Security</h2>
              <p className="text-slate-600 leading-relaxed">
                Zagros Solutions Company has implemented industry-standard security measures designed to secure your personal information from accidental loss and from unauthorized access, use, alteration, and disclosure. All data inputted into the HealthDesk system is stored on secure servers behind robust firewalls and protected by modern encryption standards.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-3 border-b pb-2">4. Contact Information</h2>
              <p className="text-slate-600 leading-relaxed">
                To ask questions or comment about this privacy policy and our privacy practices, please contact Zagros Solutions Company support channels.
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
