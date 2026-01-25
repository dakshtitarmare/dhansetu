import { useNavigate } from "react-router";
import { Phone, ShieldX, CheckCircle } from "lucide-react";
import { Button } from "@/app/components/ui/button";

export function VittRakshak() {
  const navigate = useNavigate();

  const riskIndicators = [
    "Large amount (25x usual)",
    "Unknown recipient",
    "Unusual time (late night)",
    'Scam keywords detected: "Aadhaar", "verification"',
  ];

  return (
    <div className="flex flex-col min-h-screen max-w-none mx-auto">
      {/* Red Pulsing Header */}
      <header className="bg-gradient-to-r from-red-600 to-red-700 text-white p-4 shadow-lg animate-pulse">
        <div className="flex items-center justify-center gap-2">
          <span className="text-3xl">🚨</span>
          <h1 className="text-2xl font-bold">FRAUD ALERT</h1>
        </div>
      </header>

      {/* Content Grid */}
      <div className="flex-1 bg-gradient-to-b from-red-50 to-white p-4 overflow-auto grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Left Column: Warning & Transaction Details */}
        <div>
          {/* Warning Banner */}
          <div className="bg-red-100 border-2 border-red-600 rounded-lg p-4 mb-6 text-center">
            <div className="text-2xl mb-2">⚠️</div>
            <div className="text-xl font-bold text-red-700">
              SUSPICIOUS TRANSACTION
              <br />
              DETECTED!
            </div>
          </div>

          {/* Transaction Details */}
          <div className="bg-white rounded-lg border-2 border-red-200 p-6 mb-6 text-center shadow-lg">
            <span className="text-5xl mb-4 block">👴</span>
            <div className="text-xl font-semibold text-gray-900 mb-4">Papa</div>
            <div className="text-4xl font-bold text-red-600 mb-4">₹50,000</div>
            <div className="space-y-2 text-sm text-gray-700">
              <div>
                <span className="font-medium">To:</span> +91-9876-543210
              </div>
              <div className="text-gray-500">(Unknown Contact)</div>
              <div className="mt-3">
                <span className="font-medium">Time:</span> 11:15 PM
              </div>
              <div>
                <span className="font-medium">Date:</span> Jan 24, 2026
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Risk Indicators, AI Verdict & Actions */}
        <div>
          {/* Risk Indicators */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">⚠️</span>
              <h2 className="text-lg font-bold text-gray-900">HIGH RISK INDICATORS:</h2>
            </div>
            <div className="bg-red-50 rounded-lg border border-red-200 p-4">
              <ul className="space-y-2">
                {riskIndicators.map((indicator, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-red-600 mt-0.5">⚫</span>
                    <span>{indicator}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* AI Verdict */}
          <div className="bg-red-100 border border-red-300 rounded-lg p-4 mb-6 text-center">
            <div className="flex items-center justify-center gap-2 text-xl font-bold text-red-700">
              <span>🤖</span>
              <span>AI Confidence: 95% SCAM</span>
            </div>
          </div>

          <div className="border-t-2 border-gray-200 my-6"></div>

          {/* Action Section */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
              What do you want to do?
            </h3>
            <div className="space-y-3 max-w-sm mx-auto">
              {/* Call Button - Primary */}
              <Button className="w-full h-14 text-lg bg-red-600 hover:bg-red-700 shadow-lg">
                <Phone className="w-6 h-6 mr-2" />
                CALL PAPA NOW
              </Button>

              {/* Block Button - Secondary */}
              <Button className="w-full h-12 text-base bg-orange-500 hover:bg-orange-600">
                <ShieldX className="w-5 h-5 mr-2" />
                BLOCK TRANSACTION
              </Button>

              {/* Approve Button - Tertiary */}
              <Button
                variant="outline"
                className="w-full h-10 text-sm text-gray-600 border-gray-300"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                It's Safe - Approve
              </Button>
            </div>
          </div>

          {/* Alert Timestamp */}
          <div className="text-center text-sm text-gray-500 mb-4">
            <span className="inline-flex items-center gap-1">
              <span>⏱️</span>
              <span>Alert sent: 2 seconds ago</span>
            </span>
          </div>

          {/* Back Button */}
          <div className="max-w-sm mx-auto">
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => navigate("/")}
            >
              Back to Dashboard
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}
