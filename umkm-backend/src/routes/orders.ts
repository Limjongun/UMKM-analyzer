import { Router, Response } from "express";
import { prisma } from "../prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

const requireBusiness = (req: AuthRequest, res: Response, next: any) => {
  if (!req.user?.businessId) {
    return res.status(403).json({ message: "Business profile required." });
  }
  next();
};

// Helper: generate invoice number
async function generateInvoiceNo(businessId: string): Promise<string> {
  const count = await prisma.order.count({ where: { businessId } });
  return `#INV-${String(count + 1001).padStart(4, "0")}`;
}

// GET all orders
router.get("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orders = await prisma.order.findMany({
      where: { businessId: req.user!.businessId! },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET order summary (KPIs)
router.get("/summary", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    const [total, pending, diproses, dikirim, selesai, dibatalkan] = await Promise.all([
      prisma.order.count({ where: { businessId } }),
      prisma.order.count({ where: { businessId, status: "PENDING" } }),
      prisma.order.count({ where: { businessId, status: "DIPROSES" } }),
      prisma.order.count({ where: { businessId, status: "DIKIRIM" } }),
      prisma.order.count({ where: { businessId, status: "SELESAI" } }),
      prisma.order.count({ where: { businessId, status: "DIBATALKAN" } }),
    ]);
    res.json({ total, pending, diproses, dikirim, selesai, dibatalkan });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET single order
router.get("/:id", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, businessId: req.user!.businessId! },
      include: { items: true },
    });
    if (!order) { res.status(404).json({ message: "Order not found" }); return; }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST create order
router.post("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerName, customerPhone, customerAddress, notes, isDigital, items, adCampaignId } = req.body;
    const businessId = req.user!.businessId!;

    if (!items || items.length === 0) {
      res.status(400).json({ message: "Pesanan harus memiliki minimal 1 item." });
      return;
    }

    const totalAmount = items.reduce((sum: number, item: any) =>
      sum + (Number(item.unitPrice) * Number(item.quantity)), 0
    );

    const invoiceNo = await generateInvoiceNo(businessId);

    try {
      const order = await prisma.$transaction(async (tx) => {
        // 1. Check stock for physical items
        if (!isDigital) {
          for (const item of items) {
            if (!item.productId) continue;
            if (item.variantId) {
              const variant = await tx.productVariant.findUnique({ where: { id: item.variantId }});
              if (!variant || variant.stock < item.quantity) throw new Error(`Stok tidak cukup untuk ${item.productName}`);
            } else {
              const product = await tx.product.findUnique({ where: { id: item.productId }});
              if (!product || product.stock < item.quantity) throw new Error(`Stok tidak cukup untuk ${item.productName}`);
            }
          }
        }

        // 2. Create order
        const newOrder = await tx.order.create({
          data: {
            businessId,
            invoiceNo,
            customerName,
            customerPhone: customerPhone || null,
            customerAddress: customerAddress || null,
            notes: notes || null,
            status: "PENDING",
            totalAmount,
            isDigital: isDigital || false,
            adCampaignId: adCampaignId || null,
            items: {
              create: items.map((item: any) => ({
                productName: item.productName,
                productId: item.productId || null,
                variantName: item.variantName || null,
                variantId: item.variantId || null,
                quantity: Number(item.quantity),
                unitPrice: Number(item.unitPrice),
                subtotal: Number(item.unitPrice) * Number(item.quantity),
              })),
            },
          },
          include: { items: true },
        });

        // 3. Deduct stock and create StockMovement
        if (!isDigital) {
          for (const item of items) {
            if (!item.productId) continue;
            
            await tx.stockMovement.create({
              data: {
                businessId,
                productId: item.productId,
                variantId: item.variantId || null,
                type: "OUT",
                quantity: item.quantity,
                reference: `Pesanan ${invoiceNo}`,
                notes: "Pengurangan stok otomatis"
              }
            });

            if (item.variantId) {
              await tx.productVariant.update({
                where: { id: item.variantId },
                data: { stock: { decrement: item.quantity }, sold: { increment: item.quantity } }
              });
              const allVariants = await tx.productVariant.findMany({ where: { productId: item.productId } });
              const totalStock = allVariants.reduce((sum, v) => sum + v.stock, 0);
              const totalSold = allVariants.reduce((sum, v) => sum + v.sold, 0);
              await tx.product.update({
                where: { id: item.productId },
                data: { stock: totalStock, sold: totalSold }
              });
            } else {
              await tx.product.update({
                where: { id: item.productId },
                data: { stock: { decrement: item.quantity }, sold: { increment: item.quantity } }
              });
            }
          }
        }

        return newOrder;
      });

      res.status(201).json(order);
    } catch (transactionError: any) {
      res.status(400).json({ message: transactionError.message || "Gagal membuat pesanan." });
      return;
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// PATCH update order status
router.patch("/:id/status", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ["PENDING", "DIPROSES", "DIKIRIM", "SELESAI", "DIBATALKAN"];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ message: "Status tidak valid." });
      return;
    }

    const existing = await prisma.order.findFirst({
      where: { id: req.params.id, businessId: req.user!.businessId! },
      include: { items: true }
    });
    if (!existing) { res.status(404).json({ message: "Order not found" }); return; }

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: req.params.id },
        data: { status },
        include: { items: true },
      });

      // If cancelling a non-digital order that wasn't previously cancelled
      if (status === "DIBATALKAN" && existing.status !== "DIBATALKAN" && !existing.isDigital) {
        for (const item of existing.items) {
          if (!item.productId) continue;
          
          await tx.stockMovement.create({
            data: {
              businessId: existing.businessId,
              productId: item.productId,
              variantId: item.variantId || null,
              type: "IN",
              quantity: item.quantity,
              reference: `Pembatalan ${existing.invoiceNo}`,
              notes: "Pengembalian stok otomatis"
            }
          });

          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity }, sold: { decrement: item.quantity } }
            });
            const allVariants = await tx.productVariant.findMany({ where: { productId: item.productId } });
            const totalStock = allVariants.reduce((sum, v) => sum + v.stock, 0);
            const totalSold = allVariants.reduce((sum, v) => sum + v.sold, 0);
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: totalStock, sold: Math.max(0, totalSold) }
            });
          } else {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity }, sold: { decrement: item.quantity } }
            });
          }
        }
      }

      return order;
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE order
router.delete("/:id", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.order.findFirst({
      where: { id: req.params.id, businessId: req.user!.businessId! },
    });
    if (!existing) { res.status(404).json({ message: "Order not found" }); return; }

    await prisma.order.delete({ where: { id: req.params.id } });
    res.json({ message: "Order deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
