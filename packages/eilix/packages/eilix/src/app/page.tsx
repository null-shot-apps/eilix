'use client';

import { useState } from 'react';

const examples = [
  'Fuel subsidy',
  'Dating in Lagos',
  'NYSC',
  'Nigerian banks',
  'Crypto Twitter'
];

export default function Landing() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const charCount = input.length;
  const maxChars = 500;

  const handleGenerate = async () => {
    if (!input.trim() || isLoading) return;
    
    setIsLoading(true);
    setOutput('');
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: input })
      });
      
      const data = await response.json() as { tweet?: string };
      setOutput(data.tweet || 'Error generating tweet');
    } catch {
      setOutput('Failed to generate tweet. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err: unknown) {
      console.error('Failed to copy:', err);
    }
  };

  const handleExampleClick = (example: string) => {
    setInput(`Explain ${example} like I&apos;m from X…`);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-white text-black flex items-center justify-center p-6">
      <main className="w-full max-w-2xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            EILIX
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            Explain It Like I&apos;m From X (Twitter)
          </p>
        </div>

        {/* Examples */}
        <div className="flex flex-wrap gap-2 justify-center">
          {examples.map((example) => (
            <button
              key={example}
              onClick={() => handleExampleClick(example)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
            >
              {example}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="space-y-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, maxChars))}
            placeholder="Explain fuel subsidy like I&apos;m from X…"
            className="w-full h-32 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-black"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleGenerate();
              }
            }}
          />
          <div className="text-right text-sm text-gray-500">
            {charCount}/{maxChars}
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!input.trim() || isLoading}
          className="w-full py-4 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Generating...' : 'Generate Tweet'}
        </button>

        {/* Output */}
        {output && (
          <div className="space-y-4">
            <div className="p-6 border border-gray-300 rounded-lg bg-gray-50 min-h-[120px]">
              <p className="text-base md:text-lg leading-relaxed whitespace-pre-wrap">
                {output}
              </p>
            </div>
            
            <button
              onClick={handleCopy}
              className="w-full py-4 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              {copied ? '✓ Copied!' : 'Copy Tweet'}
            </button>
            
            <p className="text-center text-sm text-gray-500">
              Paste & post on X
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

