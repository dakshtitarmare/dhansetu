import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Settings, UserPlus, ShieldCheck } from "lucide-react";
import { Switch } from "@/app/components/ui/switch";
import { Button } from "@/app/components/ui/button";

export function ParivarSync() {
  const navigate = useNavigate();
  const [familyMembers] = useState([
    {
      id: 1,
      emoji: "👴",
      name: "Papa",
      verified: true,
      lastActivity: "2 hours ago",
    },
    {
      id: 2,
      emoji: "👩",
      name: "Mummy",
      verified: true,
      lastActivity: "5 min ago",
    },
  ]);

  const [billNotifications] = useState([
    {
      id: 1,
      emoji: "💡",
      title: "Electricity Bill",
      notifyPapa: true,
      voiceText: "Beta ne bill bhara",
    },
    {
      id: 2,
      emoji: "🌐",
      title: "Internet Bill",
      notifyPapa: true,
      voiceText: "Internet ka bill",
    },
    {
      id: 3,
      emoji: "🍕",
      title: "Personal Expenses",
      notifyPapa: false,
      private: true,
    },
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-white mx-auto">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b h-[60px] flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-1 hover:bg-gray-100 rounded">
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Parivar-Sync</h1>
        </div>
        <Settings className="w-6 h-6 text-gray-700" />
      </header>

      {/* Content Grid */}
      <div className="flex-1 overflow-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">

        {/* Left Column: Family Members & Vitt-Rakshak */}
        <div className="space-y-6">
          {/* Family Members Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">👨‍👩‍👧</span>
              <h2 className="text-lg font-semibold text-gray-900">Connected Family Members</h2>
            </div>
            <div className="space-y-3 mb-4">
              {familyMembers.map((member) => (
                <div key={member.id} className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="text-4xl">{member.emoji}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{member.name}</div>
                      <div className="flex items-center gap-1 text-sm text-green-600 mb-1">
                        {member.verified && "Verified ✅"}
                      </div>
                      <div className="text-sm text-gray-600">
                        Last activity: {member.lastActivity}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      View Activity
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Settings
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Button className="w-full" variant="default">
              <UserPlus className="w-4 h-4 mr-2" />
              Invite Family Member
            </Button>
          </div>

          {/* Vitt-Rakshak Section (Moved here on Desktop) */}
          <div className="hidden md:block">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-gray-700" />
              <h2 className="text-lg font-semibold text-gray-900">Vitt-Rakshak (Fraud Guard)</h2>
            </div>
            <div className="bg-green-50 rounded-lg border border-green-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-semibold text-gray-900">STATUS: ACTIVE</span>
              </div>
              <div className="text-sm text-gray-700 mb-1">Protected: Papa, Mummy</div>
              <div className="text-sm text-gray-700 mb-4">Alerts sent to: You</div>
              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={() => navigate("/fraud-alert")}
              >
                Configure Protection
              </Button>
            </div>
          </div>
        </div>

        {/* Right Column: Bill Notifications & Vitt-Rakshak (Mobile) */}
        <div className="space-y-6">
          {/* Bill Notifications Section */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">📢</span>
              <h2 className="text-lg font-semibold text-gray-900">Your Bill Notifications</h2>
            </div>
            <div className="text-sm text-gray-600 mb-4">(What family members see)</div>
            <div className="space-y-3">
              {billNotifications.map((bill) => (
                <div key={bill.id} className="bg-white rounded-lg border p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{bill.emoji}</span>
                      <span className="font-medium text-gray-900">{bill.title}</span>
                    </div>
                    <Button variant="ghost" size="sm" className="text-blue-600">
                      Edit
                    </Button>
                  </div>
                  {bill.private ? (
                    <div className="text-sm text-red-600">❌ Private (Family can't see)</div>
                  ) : (
                    <>
                      <div className="text-sm text-green-600 mb-1">
                        ✅ Papa gets notification
                      </div>
                      <div className="text-sm text-gray-600">Voice: "{bill.voiceText}"</div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Vitt-Rakshak Section (Mobile Only) */}
          <div className="md:hidden">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-gray-700" />
              <h2 className="text-lg font-semibold text-gray-900">Vitt-Rakshak (Fraud Guard)</h2>
            </div>
            <div className="bg-green-50 rounded-lg border border-green-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-semibold text-gray-900">STATUS: ACTIVE</span>
              </div>
              <div className="text-sm text-gray-700 mb-1">Protected: Papa, Mummy</div>
              <div className="text-sm text-gray-700 mb-4">Alerts sent to: You</div>
              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={() => navigate("/fraud-alert")}
              >
                Configure Protection
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
