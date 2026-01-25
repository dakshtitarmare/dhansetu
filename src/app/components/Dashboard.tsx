import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Menu,
  Bell,
  User,
  UtensilsCrossed,
  Car,
  Tv,
  Lightbulb,
  Mic,
  BarChart3,
  Users,
} from "lucide-react";
import { Progress } from "@/app/components/ui/progress";
import { Button } from "@/app/components/ui/button";

export function Dashboard() {
  const navigate = useNavigate();
  const [currentSpent] = useState(32450);
  const [budget] = useState(35000);
  const budgetPercent = (currentSpent / budget) * 100;
  const isUnderBudget = currentSpent < budget;

  const spending = [
    { icon: UtensilsCrossed, label: "Food", amount: 8500, percent: 26, color: "bg-orange-500" },
    { icon: Car, label: "Transport", amount: 4200, percent: 13, color: "bg-blue-500" },
    { icon: Tv, label: "Entertainment", amount: 2400, percent: 7, color: "bg-purple-500" },
    { icon: Lightbulb, label: "Bills", amount: 6500, percent: 20, color: "bg-yellow-500" },
  ];

  const transactions = [
    { icon: "🍕", title: "Swiggy", category: "Food Delivery · Just now", amount: 450 },
    { icon: "🚗", title: "Auto", category: "Transport · Voice entry ✓", amount: 50 },
    { icon: "💡", title: "Electricity Bill", category: "Bills · Paid to MSEB", amount: 2500 },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-white mx-auto">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b h-[60px] flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-3">
          <Menu className="w-6 h-6 text-gray-700" />
          <h1 className="text-xl font-bold text-gray-900">DhanSetu</h1>
        </div>
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-gray-700" />
          <User className="w-6 h-6 text-gray-700" />
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Budget & Spending (Mobile: Top) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Budget Section */}
          <div className="p-4 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl border border-blue-100 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">💰</span>
              <span className="text-sm text-gray-600">This Month</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              ₹{currentSpent.toLocaleString()} / ₹{budget.toLocaleString()}
            </div>
            <div className="mb-2">
              <Progress
                value={budgetPercent}
                className="h-3"
                indicatorClassName={isUnderBudget ? "bg-green-500" : "bg-red-500"}
              />
            </div>
            <div className={`text-sm ${isUnderBudget ? "text-green-600" : "text-red-600"}`}>
              {isUnderBudget ? "✅" : "⚠️"} {isUnderBudget ? "Under" : "Over"} budget by ₹
              {Math.abs(budget - currentSpent).toLocaleString()}
            </div>
          </div>

          {/* Spending Breakdown */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-gray-700" />
              <h2 className="text-lg font-semibold text-gray-900">Spending Breakdown</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {spending.map((item) => (
                <div key={item.label} className="bg-white rounded-lg border p-3 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <item.icon className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-gray-900">{item.label}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-900">₹{item.amount.toLocaleString()}</span>
                      <span className="text-sm text-gray-500 ml-2">{item.percent}%</span>
                    </div>
                  </div>
                  <Progress value={item.percent} className="h-2" indicatorClassName={item.color} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Transactions (Mobile: Bottom) */}
        <div className="lg:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">⚡</span>
            <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
          </div>
          <div className="space-y-3">
            {transactions.map((transaction, index) => (
              <div key={index} className="bg-white rounded-lg border p-3 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{transaction.icon}</span>
                    <div>
                      <div className="font-medium text-gray-900">{transaction.title}</div>
                      <div className="text-sm text-gray-500">{transaction.category}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-red-600 font-semibold">
                    ₹{transaction.amount}
                    <span className="text-sm">▼</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Navigation (Hidden on large screens?) - Keeping visible for now as requested, but could be sidebar on desktop */}
      <nav className="border-t bg-white p-4 flex justify-around items-center lg:hidden">
        <button
          onClick={() => navigate("/voice")}
          className="flex flex-col items-center gap-1 text-gray-600 hover:text-blue-600 transition-colors"
        >
          <Mic className="w-6 h-6" />
          <span className="text-xs">Voice</span>
        </button>
        <button
          onClick={() => navigate("/subscriptions")}
          className="flex flex-col items-center gap-1 text-gray-600 hover:text-blue-600 transition-colors"
        >
          <BarChart3 className="w-6 h-6" />
          <span className="text-xs">Insights</span>
        </button>
        <button
          onClick={() => navigate("/family")}
          className="flex flex-col items-center gap-1 text-gray-600 hover:text-blue-600 transition-colors"
        >
          <Users className="w-6 h-6" />
          <span className="text-xs">Family</span>
        </button>
      </nav>

      {/* Desktop Navigation (Alternative) - You might want to add a sidebar or top nav for desktop later, 
          but for now relying on the bottom nav for mobile and perhaps simple links or similar for desktop
          if we want to hide bottom nav on desktop. 
          For this iteration, I will keep bottom nav only for mobile (lg:hidden) and rely on Dashboard buttons/links for navigation on desktop if they existed. 
          Wait, the Dashboard page relies on Bottom Nav for navigation to other features. 
          I should make sure these links are accessible on Desktop too.
      */}
      <div className="hidden lg:flex justify-center gap-8 p-4 border-t bg-gray-50">
        <Button variant="ghost" onClick={() => navigate("/voice")} className="flex gap-2">
          <Mic className="w-4 h-4" /> Voice Accountant
        </Button>
        <Button variant="ghost" onClick={() => navigate("/subscriptions")} className="flex gap-2">
          <BarChart3 className="w-4 h-4" /> Insights
        </Button>
        <Button variant="ghost" onClick={() => navigate("/family")} className="flex gap-2">
          <Users className="w-4 h-4" /> Family Sync
        </Button>
      </div>

    </div>
  );
}
