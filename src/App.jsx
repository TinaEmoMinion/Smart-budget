import { useEffect, useMemo, useState } from "react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import "./App.css";

export default function App() {
  // ================= USER =================
  const [user, setUser] = useState("");
  const [inputUser, setInputUser] = useState("");

  // ================= EXPENSES =================
  const [expenses, setExpenses] = useState([]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");

  // ================= MONTHLY BUDGETS =================
  const [budgets, setBudgets] = useState({});

  // ================= UI =================
  const [mode, setMode] = useState("month");

  const [month, setMonth] = useState(getCurrentMonth());

  // ================= HELPERS =================
  function getCurrentMonth() {
    const d = new Date();

    return `${d.getFullYear()}-${String(
      d.getMonth() + 1
    ).padStart(2, "0")}`;
  }

  // ================= LOAD =================
  useEffect(() => {
    const savedUser = localStorage.getItem("sb_user");

    const savedExpenses =
      localStorage.getItem("sb_expenses");

    const savedBudgets =
      localStorage.getItem("sb_budgets");

    if (savedUser) setUser(savedUser);

    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }

    if (savedBudgets) {
      setBudgets(JSON.parse(savedBudgets));
    }
  }, []);

  // ================= SAVE =================
  useEffect(() => {
    localStorage.setItem("sb_user", user);
  }, [user]);

  useEffect(() => {
    localStorage.setItem(
      "sb_expenses",
      JSON.stringify(expenses)
    );
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(
      "sb_budgets",
      JSON.stringify(budgets)
    );
  }, [budgets]);

  // ================= AUTH =================
  function login() {
    if (!inputUser.trim()) return;

    setUser(inputUser.trim());
  }

  function logout() {
    setUser("");
  }

  // ================= CRUD =================
  function addExpense() {
    if (!title || !amount) return;

    const newExpense = {
      id: Date.now(),
      title,
      amount: Number(amount),
      category,
      month,
      createdAt: new Date().toISOString(),
    };

    setExpenses([newExpense, ...expenses]);

    setTitle("");
    setAmount("");
  }

  function deleteExpense(id) {
    setExpenses(
      expenses.filter((e) => e.id !== id)
    );
  }

  // ================= FILTER =================
  const monthExpenses = useMemo(() => {
    return expenses.filter(
      (e) => e.month === month
    );
  }, [expenses, month]);

  // ================= TOTAL =================
  const monthTotal = monthExpenses.reduce(
    (sum, e) => sum + e.amount,
    0
  );

  // ================= BUDGET =================
  const currentBudget = Number(
    budgets[month] || 0
  );

  const remaining =
    currentBudget - monthTotal;

  const overBudget =
    currentBudget > 0 &&
    monthTotal > currentBudget;

  // ================= CATEGORY TOTALS =================
  const categoryTotals = {
    food: 0,
    transport: 0,
    fun: 0,
    other: 0,
  };

  monthExpenses.forEach((e) => {
    categoryTotals[e.category] += e.amount;
  });

  // ================= PIE DATA =================
  const pieData = [
    {
      name: "Еда",
      value: categoryTotals.food,
    },
    {
      name: "Транспорт",
      value: categoryTotals.transport,
    },
    {
      name: "Развлечения",
      value: categoryTotals.fun,
    },
    {
      name: "Другое",
      value: categoryTotals.other,
    },
  ];

  const COLORS = [
    "#4f7cff",
    "#22c55e",
    "#f59e0b",
    "#ef4444",
  ];

  // ================= YEAR DATA =================
  function getYearChartData() {
    const year = new Date().getFullYear();

    const data = [];

    for (let i = 0; i < 12; i++) {
      const key = `${year}-${String(
        i + 1
      ).padStart(2, "0")}`;

      const total = expenses
        .filter((e) => e.month === key)
        .reduce((a, b) => a + b.amount, 0);

      const monthBudget = Number(
        budgets[key] || 0
      );

      let percent = 0;

      if (monthBudget > 0) {
        percent = Math.round(
          ((total - monthBudget) /
            monthBudget) *
            100
        );
      }

      data.push({
        month: key.slice(5),
        percent,
      });
    }

    return data;
  }

  const yearData = getYearChartData();

  // ================= AI =================
  function getAIAdvice() {
    if (monthTotal === 0) {
      return "💡 Добавь расходы для анализа.";
    }

    if (overBudget) {
      return "⚠️ Ты превышаешь бюджет этого месяца.";
    }

    const foodPercent =
      (categoryTotals.food / monthTotal) * 100;

    if (foodPercent > 50) {
      return "🍔 Более 50% расходов приходится на еду.";
    }

    if (categoryTotals.fun > categoryTotals.transport) {
      return "🎮 Развлечения занимают большую часть свободных расходов.";
    }

    return "📊 Финансовая ситуация стабильна.";
  }

  // ================= LOGIN =================
  if (!user) {
    return (
      <div className="page">
        <div className="card">

          <div className="header">
            <div>
              <div className="logo">
                💰 Smart Budget
              </div>

              <div className="subtitle">
                Умный финансовый трекер
              </div>
            </div>
          </div>

          <div className="section">

            <div className="sectionTitle">
              Вход
            </div>

            <input
              className="input"
              placeholder="Введите имя"
              value={inputUser}
              onChange={(e) =>
                setInputUser(e.target.value)
              }
            />

            <button
              className="button"
              onClick={login}
            >
              Войти
            </button>

          </div>

        </div>
      </div>
    );
  }

  // ================= MAIN =================
  return (
    <div className="page">
      <div className="card">

        {/* HEADER */}
        <div className="header">

          <div>
            <div className="logo">
              💰 Smart Budget
            </div>

            <div className="subtitle">
              Привет, {user} 👋
            </div>
          </div>

          <button
            className="logoutBtn"
            onClick={logout}
          >
            Выйти
          </button>

        </div>

        {/* HERO */}
        <div className="heroCard">

          <div className="heroLabel">
            Остаток бюджета
          </div>

          <div className="heroAmount">
            {currentBudget > 0
              ? `${remaining} ₸`
              : "—"}
          </div>

          <div className="heroBudget">
            Бюджет: {currentBudget || 0} ₸
          </div>

        </div>

        {/* PERIOD */}
        <div className="section">

          <div className="sectionTitle">
            Период
          </div>

          <div className="modeSwitcher">

            <button
              className={
                mode === "month"
                  ? "modeButton activeMode"
                  : "modeButton"
              }
              onClick={() =>
                setMode("month")
              }
            >
              Месяц
            </button>

            <button
              className={
                mode === "year"
                  ? "modeButton activeMode"
                  : "modeButton"
              }
              onClick={() =>
                setMode("year")
              }
            >
              Год
            </button>

          </div>

          <input
            className="input"
            type="month"
            value={month}
            onChange={(e) =>
              setMonth(e.target.value)
            }
          />

        </div>

        {/* BUDGET */}
        <div className="section">

          <div className="sectionTitle">
            Бюджет месяца
          </div>

          <input
            className="input"
            type="number"
            placeholder="Введите бюджет"
            value={budgets[month] || ""}
            onChange={(e) =>
              setBudgets({
                ...budgets,
                [month]: e.target.value,
              })
            }
          />

          {overBudget && (
            <div className="warning">
              ⚠️ Бюджет превышен
            </div>
          )}

        </div>

        {/* AI */}
        <div className="section">

          <div className="sectionTitle">
            AI Анализ
          </div>

          <div className="aiBox">
            🤖 {getAIAdvice()}
          </div>

        </div>

        {/* CHARTS */}
        <div className="section">

          <div className="sectionTitle">
            Аналитика
          </div>

          {mode === "month" ? (
            <div className="chartWrapper">

              <ResponsiveContainer
                width="100%"
                height={260}
              >
                <PieChart>

                  <Pie
                    data={pieData}
                    dataKey="value"
                    outerRadius={90}
                    label
                  >
                    {pieData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={COLORS[i]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />

                </PieChart>
              </ResponsiveContainer>

            </div>
          ) : (
            <div className="chartWrapper">

              <ResponsiveContainer
                width="100%"
                height={280}
              >
                <LineChart data={yearData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />

                  <XAxis dataKey="month" />

                  <YAxis />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="percent"
                    stroke="#4f7cff"
                    strokeWidth={3}
                  />

                </LineChart>
              </ResponsiveContainer>

            </div>
          )}

        </div>

        {/* ADD */}
        <div className="section">

          <div className="sectionTitle">
            Добавить расход
          </div>

          <input
            className="input"
            placeholder="Название"
            value={title}
            onChange={(e) =>
              setTitle(e.target.value)
            }
          />

          <input
            className="input"
            type="number"
            placeholder="Сумма"
            value={amount}
            onChange={(e) =>
              setAmount(e.target.value)
            }
          />

          <select
            className="input"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
          >
            <option value="food">
              🍔 Еда
            </option>

            <option value="transport">
              🚕 Транспорт
            </option>

            <option value="fun">
              🎮 Развлечения
            </option>

            <option value="other">
              📦 Другое
            </option>
          </select>

          <button
            className="button"
            onClick={addExpense}
          >
            + Добавить расход
          </button>

        </div>

        {/* HISTORY */}
        <div className="section">

          <div className="sectionTitle">
            История расходов
          </div>

          <div className="list">

            {monthExpenses.length === 0 && (
              <div className="empty">
                Пока нет расходов
              </div>
            )}

            {monthExpenses.map((e) => (
              <div
                key={e.id}
                className="item"
              >

                <div>
                  <div className="expenseTitle">
                    {e.title}
                  </div>

                  <div className="expenseCategory">
                    {e.category}
                  </div>
                </div>

                <div className="expenseRight">

                  <b>{e.amount} ₸</b>

                  <button
                    onClick={() =>
                      deleteExpense(e.id)
                    }
                  >
                    ✕
                  </button>

                </div>

              </div>
            ))}

          </div>

        </div>

      </div>
    </div>
  );
}