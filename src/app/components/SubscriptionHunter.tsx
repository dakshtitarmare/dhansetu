import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, RefreshCw, Plus } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";

export function SubscriptionHunter() {
  const navigate = useNavigate();
  const [totalCost] = useState(2648);
  const [potentialSavings] = useState(1299);

  const unusedSubscriptions = [
    {
      id: 1,
      emoji: "🎬",
      name: "Netflix",
      cost: 649,
      renewal: "Feb 23",
      lastUsed: "47 days ago",
      usage: null,
      recommend: "Cancel",
      reason: "Not used in 45+ days",
    },
    {
      id: 2,
      emoji: "🍔",
      name: "Zomato Pro",
      cost: 299,
      renewal: "3 days",
      lastUsed: null,
      usage: "0 orders/month",
      recommend: "Don't Renew",
      reason: "You're not using it",
    },
  ];

  const activeSubscriptions = [
    {
      id: 3,
      emoji: "🎵",
      name: "Spotify",
      cost: 119,
      period: "month",
      lastUsed: "2 days ago",
      status: "Active - Keep this",
    },
    {
      id: 4,
      emoji: "📺",
      name: "Amazon Prime",
      cost: 1499,
      costPerMonth: 125,
      period: "year",
      lastUsed: "Yesterday",
      status: "Good value - Keep",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-white mx-auto">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b h-[60px] flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-1 hover:bg-gray-100 rounded">
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Hidden Subscriptions</h1>
        </div>
        <button className="p-1 hover:bg-gray-100 rounded">
          <RefreshCw className="w-6 h-6 text-gray-700" />
        </button>
      </header>

      {/* Content Grid */}
      <div className="flex-1 overflow-auto p-4 pb-20 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Overview & Unused Subscriptions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overview Section */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border p-4">
            <div className="text-sm text-gray-600 mb-1">Total Monthly Cost</div>
            <div className="text-3xl font-bold text-gray-900 mb-4">₹{totalCost}</div>
            <div className="bg-green-100 rounded-lg p-3 border border-green-200">
              <div className="text-sm text-green-700 mb-1">💡 Potential Savings</div>
              <div className="text-2xl font-bold text-green-700">₹{potentialSavings} / month</div>
            </div>
          </div>

          {/* Trust Badge */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span>📧</span>
              <span>Auto-Scanned via Gmail ✅</span>
            </div>
            <span>Last scan: 2 hours ago</span>
          </div>

          {/* Unused Subscriptions */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-3 h-3 bg-red-500 rounded-full"></span>
              <h2 className="text-lg font-semibold text-gray-900">Unused Subscriptions (2)</h2>
            </div>
            <div className="space-y-4">
              {unusedSubscriptions.map((sub) => (
                <div key={sub.id} className="bg-red-50 rounded-lg border border-red-200 p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{sub.emoji}</span>
                        <div>
                          <div className="font-semibold text-gray-900">{sub.name}</div>
                          <div className="text-lg font-bold text-gray-900">₹{sub.cost} / month</div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 text-sm text-gray-700">
                      <div>📅 {sub.renewal.includes("days") ? `Renews in: ${sub.renewal}` : `Next renewal: ${sub.renewal}`}</div>
                      {sub.lastUsed && <div>⏱️ Last used: {sub.lastUsed}</div>}
                      {sub.usage && <div>📊 Usage: {sub.usage}</div>}
                    </div>
                  </div>

                  <div className="bg-red-100 rounded p-2 mb-3 mt-3">
                    <div className="text-sm font-semibold text-red-700">
                      ⚠️ RECOMMEND: {sub.recommend}
                    </div>
                    <div className="text-xs text-red-600">{sub.reason}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="destructive" size="sm" className="flex-1">
                      {sub.recommend === "Cancel" ? "Cancel Now" : "Don't Renew"}
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Keep
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Active Subscriptions */}
        <div>
          {/* Active Subscriptions */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <h2 className="text-lg font-semibold text-gray-900">Active Subscriptions (2)</h2>
            </div>
            <div className="space-y-4">
              {activeSubscriptions.map((sub) => (
                <div key={sub.id} className="bg-green-50 rounded-lg border border-green-200 p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{sub.emoji}</span>
                      <div>
                        <div className="font-semibold text-gray-900">{sub.name}</div>
                        <div className="text-lg font-bold text-gray-900">
                          ₹{sub.cost} / {sub.period}
                          {sub.costPerMonth && (
                            <span className="text-sm text-gray-600 ml-1">
                              (₹{sub.costPerMonth}/mo)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-700 mb-2">⏱️ Last used: {sub.lastUsed}</div>
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-200">
                    ✅ {sub.status}
                  </Badge>
                  <div className="mt-3">
                    <Button variant="ghost" size="sm" className="w-full">
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add Manual Subscription */}
          <Button variant="outline" className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add Manual Subscription
          </Button>
        </div>
      </div>
    </div>
  );
}
