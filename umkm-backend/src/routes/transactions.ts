import { Router, Response } from "express";
import { prisma } from "../prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// Middleware to ensure user has a business
const requireBusiness = (req: AuthRequest, res: Response, next: any) => {
  if (!req.user?.businessId) {
    return res.status(403).json({ message: "Business profile required." });
  }
  next();
};

// Create a transaction
router.post("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, amount, category, description, date, status, dueDate } = req.body;
    
    const transaction = await prisma.transaction.create({
      data: {
        businessId: req.user!.businessId!,
        type, // "INCOME", "EXPENSE", "DEBT", "RECEIVABLE"
        amount: parseFloat(amount),
        category,
        description,
        status: status || "LUNAS",
        dueDate: dueDate ? new Date(dueDate) : null,
        date: date ? new Date(date) : new Date(),
      },
    });

    res.status(201).json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a transaction
router.delete("/:id", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Ensure the transaction belongs to this business
    const existing = await prisma.transaction.findFirst({
      where: { id, businessId: req.user!.businessId! }
    });

    if (!existing) {
      res.status(404).json({ message: "Transaction not found" });
      return;
    }

    await prisma.transaction.delete({
      where: { id }
    });

    res.json({ message: "Transaction deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update transaction status
router.patch("/:id", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const existing = await prisma.transaction.findFirst({
      where: { id, businessId: req.user!.businessId! }
    });

    if (!existing) {
      res.status(404).json({ message: "Transaction not found" });
      return;
    }

    const updated = await prisma.transaction.update({
      where: { id },
      data: { status }
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all transactions
router.get("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { businessId: req.user!.businessId! },
      orderBy: { date: "desc" },
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get financial summary
router.get("/summary", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    
    const transactions = await prisma.transaction.findMany({
      where: { businessId },
    });

    let totalIncome = 0;
    let totalExpense = 0;
    let totalReceivables = 0;
    let totalDebts = 0;

    transactions.forEach(t => {
      // Pemasukan Lunas
      if (t.type === "INCOME" && t.status === "LUNAS") totalIncome += t.amount;
      // Pengeluaran Lunas
      if (t.type === "EXPENSE" && t.status === "LUNAS") totalExpense += t.amount;
      
      // Piutang (Receivables)
      if ((t.type === "RECEIVABLE" || t.type === "INCOME") && t.status === "PENDING") totalReceivables += t.amount;
      // Hutang (Debts)
      if ((t.type === "DEBT" || t.type === "EXPENSE") && t.status === "PENDING") totalDebts += t.amount;
    });

    const netProfit = totalIncome - totalExpense;

    res.json({
      totalIncome,
      totalExpense,
      netProfit,
      totalReceivables,
      totalDebts,
      transactionCount: transactions.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get cashflow chart data (grouped by month)
router.get("/cashflow", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    
    const transactions = await prisma.transaction.findMany({
      where: { 
        businessId,
        status: "LUNAS" // Only count paid transactions in cashflow
      },
      orderBy: { date: "asc" },
    });

    const monthlyMap: Record<string, { pemasukan: number, pengeluaran: number }> = {};
    
    transactions.forEach(t => {
      const monthStr = t.date.toLocaleString('id-ID', { month: 'short', year: 'numeric' });
      if (!monthlyMap[monthStr]) {
        monthlyMap[monthStr] = { pemasukan: 0, pengeluaran: 0 };
      }
      
      if (t.type === "INCOME") {
        monthlyMap[monthStr].pemasukan += t.amount;
      } else if (t.type === "EXPENSE") {
        monthlyMap[monthStr].pengeluaran += t.amount;
      }
    });

    // Convert map to array format for Recharts
    const cashflowData = Object.entries(monthlyMap).map(([bulan, data]) => ({
      bulan,
      pemasukan: data.pemasukan,
      pengeluaran: data.pengeluaran
    }));

    res.json(cashflowData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get financial distribution for pie charts
router.get("/distribution", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    
    const transactions = await prisma.transaction.findMany({
      where: { businessId },
    });

    const incomeByCategory: Record<string, number> = {};
    const expenseByCategory: Record<string, number> = {};
    const statusDistribution = {
      lunas: 0,
      pending: 0
    };

    transactions.forEach(t => {
      // 1. Income Category (Only LUNAS to represent real income, or both? Let's use both to see potential income distribution, but LUNAS is safer. Let's include both for general category distribution, but actually it's better to show only what we have. Let's show all for category distribution.)
      if (t.type === "INCOME" || t.type === "RECEIVABLE") {
        incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
      }
      // 2. Expense Category
      if (t.type === "EXPENSE" || t.type === "DEBT") {
        expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
      }
      // 3. Status Distribution (Nominal uang)
      if (t.status === "LUNAS") {
        statusDistribution.lunas += t.amount;
      } else if (t.status === "PENDING") {
        statusDistribution.pending += t.amount;
      }
    });

    res.json({
      incomeByCategory: Object.entries(incomeByCategory).map(([name, value]) => ({ name, value })),
      expenseByCategory: Object.entries(expenseByCategory).map(([name, value]) => ({ name, value })),
      statusDistribution: [
        { name: "Lunas", value: statusDistribution.lunas },
        { name: "Pending", value: statusDistribution.pending }
      ]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
// Get mismatch check between products revenue and recorded income
router.get("/mismatch-check", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    
    const [products, transactions] = await Promise.all([
      prisma.product.findMany({ where: { businessId } }),
      prisma.transaction.findMany({ where: { businessId } })
    ]);

    let totalProductRevenue = 0;
    products.forEach(p => {
      totalProductRevenue += p.revenue;
    });

    let totalIncome = 0;
    let pendingIncome = 0;

    transactions.forEach(t => {
      if (t.type === "INCOME" && t.status === "LUNAS") {
        totalIncome += t.amount;
      }
      if ((t.type === "RECEIVABLE" || t.type === "INCOME") && t.status === "PENDING") {
        pendingIncome += t.amount;
      }
    });

    // We consider it a mismatch if product revenue is greater than recorded paid income
    const mismatchAmount = Math.max(0, totalProductRevenue - totalIncome);
    
    // Check if the mismatch is accounted for by pending income (piutang)
    const accountedByPending = Math.min(mismatchAmount, pendingIncome);
    const unaccountedMismatch = Math.max(0, mismatchAmount - pendingIncome);
    
    const isMismatch = mismatchAmount > 0;

    res.json({
      totalProductRevenue,
      totalIncome,
      mismatchAmount,
      pendingIncome,
      accountedByPending,
      unaccountedMismatch,
      isMismatch
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
