import React, { useState } from 'react';
import { ShieldCheck, Copy, Check, Clock, Sparkles } from 'lucide-react';

export function JwtDecoderTool() {
  const [token, setToken] = useState(
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfOTQ4MjEiLCJuYW1lIjoiQWxleCBNb3JnYW4iLCJlbWFpbCI6ImFsZXhAemFwa2l0bHkuY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzM1Njg5NjAwLCJleHAiOjE4OTM0NTYwMDB9.dummysignature123456'
  );
  const [copied, setCopied] = useState(false);

  let headerObj = {};
  let payloadObj = {};
  let decodeError = '';
  let isExpired = false;
  let expDateStr = '';

  try {
    const parts = token.trim().split('.');
    if (parts.length >= 2) {
      const base64UrlDecode = (str: string) => {
        let output = str.replace(/-/g, '+').replace(/_/g, '/');
        switch (output.length % 4) {
          case 0:
            break;
          case 2:
            output += '==';
            break;
          case 3:
            output += '=';
            break;
          default:
            throw new Error('Illegal base64url string!');
        }
        return decodeURIComponent(
          atob(output)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
      };

      headerObj = JSON.parse(base64UrlDecode(parts[0]));
      payloadObj = JSON.parse(base64UrlDecode(parts[1]));

      if ((payloadObj as any).exp) {
        const expTime = Number((payloadObj as any).exp) * 1000;
        if (Number.isFinite(expTime)) {
          isExpired = Date.now() > expTime;
          expDateStr = new Date(expTime).toLocaleString();
        }
      }
    } else {
      decodeError = 'Invalid JWT format (must contain at least header and payload separated by dots)';
    }
  } catch (err: any) {
    decodeError = err.message || 'Failed to decode Base64URL JWT segments';
  }

  const sampleToken =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMTA4NDIiLCJuYW1lIjoiU2FtIFRheWxvciIsImlhdCI6MTc0MDAwMDAwMCwiZXhwIjoxODk5OTk5OTk5LCJyb2xlIjoiZWRpdG9yIn0.demo_signature_token';

  const loadSample = () => {
    setToken(sampleToken);
  };

  const handleCopy = (obj: any) => {
    navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Client-Side JWT Token Decoder & Inspector
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Decode header and payload claims safely offline. 100% private with zero backend logging.
            </p>
          </div>
          <button
            onClick={loadSample}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
          >
            <Sparkles className="h-4 w-4" />
            <span>Load Sample JWT</span>
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
              Encoded JWT String
            </label>
            <textarea
              rows={3}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {decodeError && (
            <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
              Decoder Notice: {decodeError}
            </div>
          )}

          {expDateStr && (
            <div className={`flex items-center gap-2 rounded-lg p-3 text-xs font-medium ${isExpired ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'}`}>
              <Clock className="h-4 w-4" />
              <span>Token Expiration (exp): {expDateStr} — {isExpired ? 'EXPIRED' : 'ACTIVE / VALID'}</span>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Header */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                  Header (Algorithm & Token Type)
                </h3>
                <button
                  onClick={() => handleCopy(headerObj)}
                  className="inline-flex items-center gap-1 rounded bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-red-300 leading-relaxed">
                {JSON.stringify(headerObj, null, 2)}
              </pre>
            </div>

            {/* Payload */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Payload (Claims & User Data)
                </h3>
                <button
                  onClick={() => handleCopy(payloadObj)}
                  className="inline-flex items-center gap-1 rounded bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-indigo-300 leading-relaxed">
                {JSON.stringify(payloadObj, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
