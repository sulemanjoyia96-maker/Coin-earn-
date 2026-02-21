import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const getUserId = () => {
  let id = localStorage.getItem("bubble_earn_user_id");
  if (!id) {
    id = "user_" + Math.random().toString(36).substring(2, 15);
    localStorage.setItem("bubble_earn_user_id", id);
  }
  return id;
};

const headers = () => ({
  "Content-Type": "application/json",
  "x-user-id": getUserId(),
});

export const api = {
  getUser: async () => {
    const res = await fetch("/api/user", { headers: headers() });
    return res.json();
  },
  earnCoins: async (amount: number, reason: string) => {
    const res = await fetch("/api/earn", {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ amount, reason }),
    });
    return res.json();
  },
  redeemCoins: async (coins: number, money: number, method: string, account: string) => {
    const res = await fetch("/api/redeem", {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ coins, money, method, account }),
    });
    return res.json();
  },
  getHistory: async () => {
    const res = await fetch("/api/history", { headers: headers() });
    return res.json();
  },
  getLeaderboard: async () => {
    const res = await fetch("/api/leaderboard", { headers: headers() });
    return res.json();
  },
};
