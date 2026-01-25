import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Mic, Edit, CheckCircle } from "lucide-react";
import { Button } from "@/app/components/ui/button";

type VoiceState = "idle" | "listening" | "processing" | "confirmed";

export function VoiceInput() {
  const navigate = useNavigate();
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState("");
  const [parsedData, setParsedData] = useState<{
    amount: number;
    category: string;
    note: string;
    mode: string;
  } | null>(null);

  const recentEntries = [
    {
      emoji: "🚗",
      title: "Auto",
      voice: "Pachaas rupay auto ke diye",
      amount: 50,
      time: "2 min ago",
    },
    {
      emoji: "☕",
      title: "Chai",
      voice: "Bees rupay chai pi li",
      amount: 20,
      time: "1 hour ago",
    },
    {
      emoji: "🥬",
      title: "Vegetables",
      voice: "Sabzi market 200 rupay",
      amount: 200,
      time: "5 hours ago",
    },
  ];

  const handleStartListening = () => {
    setVoiceState("listening");
    setTranscript("");
    // Simulate voice recognition
    setTimeout(() => {
      setTranscript("Pachaas rupay auto ke diye");
      setVoiceState("processing");
      setTimeout(() => {
        setParsedData({
          amount: 50,
          category: "Transport",
          note: "Auto ride",
          mode: "Cash",
        });
        setVoiceState("confirmed");
      }, 1500);
    }, 2000);
  };

  const handleSave = () => {
    setVoiceState("idle");
    setParsedData(null);
    setTranscript("");
  };

  const handleReset = () => {
    setVoiceState("idle");
    setParsedData(null);
    setTranscript("");
  };

  return (
    <div className="flex flex-col min-h-screen bg-white mx-auto">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b h-[60px] flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-1 hover:bg-gray-100 rounded">
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Voice Accountant</h1>
        </div>
      </header>

      {/* Content Grid */}
      <div className="flex-1 overflow-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Voice Widget & States */}
        <div>
          {/* Voice Widget */}
          {voiceState === "idle" && (
            <div className="mb-6">
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200 p-8 text-center mb-4">
                <button
                  onClick={handleStartListening}
                  className="w-24 h-24 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg transition-transform hover:scale-105"
                >
                  <Mic className="w-12 h-12 text-white" />
                </button>
                <div className="text-lg font-medium text-gray-700 mb-2">Tap and speak</div>
                <div className="text-sm text-gray-500 italic">
                  "Pachaas rupay auto ke diye"
                </div>
              </div>

              {/* Language Support */}
              <div className="text-center text-sm text-gray-600 mb-2">
                🗣️ <span className="font-medium">Supported Languages:</span>
              </div>
              <div className="flex justify-center gap-4 text-sm text-gray-600 mb-6">
                <span>• Hindi</span>
                <span>• English</span>
                <span>• Hinglish (mix)</span>
              </div>
            </div>
          )}

          {/* Listening State */}
          {voiceState === "listening" && (
            <div className="mb-6">
              <div className="bg-blue-50 rounded-lg border-2 border-blue-400 p-8 text-center">
                <div className="text-xl font-semibold text-blue-700 mb-4">🎤 Listening...</div>
                <div className="flex justify-center gap-2 mb-4">
                  <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                  <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse delay-75"></span>
                  <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse delay-150"></span>
                </div>
                {transcript && (
                  <div className="text-gray-700 italic mb-4">"{transcript}..."</div>
                )}
                <div className="h-8 flex items-center justify-center">
                  <div className="flex gap-1">
                    {[...Array(20)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-blue-500 rounded-full animate-pulse"
                        style={{
                          height: `${Math.random() * 32 + 8}px`,
                          animationDelay: `${i * 0.05}s`,
                        }}
                      ></div>
                    ))}
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={handleReset}
                >
                  Tap to Stop
                </Button>
              </div>
            </div>
          )}

          {/* Processing State */}
          {voiceState === "processing" && (
            <div className="mb-6">
              <div className="bg-yellow-50 rounded-lg border-2 border-yellow-400 p-8 text-center">
                <div className="text-xl font-semibold text-yellow-700 mb-4">
                  🤖 Processing...
                </div>
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-600 border-t-transparent mx-auto"></div>
              </div>
            </div>
          )}

          {/* Confirmed State */}
          {voiceState === "confirmed" && parsedData && (
            <div className="mb-6">
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-green-600 flex items-center justify-center gap-2">
                  <CheckCircle className="w-8 h-8" />
                  <span>Expense Added!</span>
                </div>
              </div>
              <div className="bg-green-50 rounded-lg border-2 border-green-200 p-4 mb-4">
                <div className="text-sm font-medium text-gray-700 mb-2">You said:</div>
                <div className="text-gray-900 italic mb-4">"{transcript}"</div>
                <div className="text-sm font-medium text-gray-700 mb-2">AI understood:</div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span>💰</span>
                    <span className="font-medium">Amount:</span>
                    <span className="font-bold">₹{parsedData.amount}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>🚗</span>
                    <span className="font-medium">Category:</span>
                    <span>{parsedData.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>📝</span>
                    <span className="font-medium">Note:</span>
                    <span>{parsedData.note}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>💵</span>
                    <span className="font-medium">Mode:</span>
                    <span>{parsedData.mode}</span>
                  </div>
                </div>
              </div>
              <div className="text-center mb-4 font-medium text-gray-700">Correct?</div>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={handleSave}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Yes, Save
                </Button>
                <Button variant="outline" className="flex-1" onClick={handleReset}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Recent Entries & Trust Badge */}
        <div>
          {/* Recent Entries */}
          <div className="border-t md:border-t-0 pt-4 md:pt-0">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              📝 Recent Voice Entries:
            </h2>
            <div className="space-y-3">
              {recentEntries.map((entry, index) => (
                <div key={index} className="bg-gray-50 rounded-lg border p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{entry.emoji}</span>
                      <span className="font-medium text-gray-900">{entry.title}</span>
                    </div>
                    <Button variant="ghost" size="sm" className="text-blue-600">
                      Edit
                    </Button>
                  </div>
                  <div className="text-sm text-gray-600 italic mb-1">"{entry.voice}"</div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-gray-900">₹{entry.amount}</span>
                    <span className="text-gray-500">{entry.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trust Badge */}
          <div className="mt-6 text-center text-sm text-gray-600 space-y-1">
            <div>⚡ Processed by Amazon Bedrock</div>
            <div>✅ 95% accuracy in Hinglish</div>
          </div>
        </div>
      </div>
    </div>
  );
}
