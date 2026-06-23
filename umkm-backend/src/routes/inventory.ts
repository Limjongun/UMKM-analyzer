import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest, requireBusiness } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

// GET /api/inventory - Get all inventory items (products without variants + all variants)
router.get("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    
    // Fetch products and variants
    const products = await prisma.product.findMany({
      where: { businessId },
      include: { variants: true },
    });

    const inventoryItems: any[] = [];

    for (const product of products) {
      if (product.variants.length > 0) {
        // If product has variants, each variant is a separate SKU
        for (const variant of product.variants) {
          inventoryItems.push({
            id: variant.id,
            productId: product.id,
            variantId: variant.id,
            name: `${product.name} - ${variant.name}`,
            sku: variant.sku || "-",
            category: product.category || "-",
            stock: variant.stock,
            minStock: variant.minStock,
            price: variant.price || product.price,
            costPrice: variant.costPrice || product.costPrice,
          });
        }
      } else {
        // Product without variants
        inventoryItems.push({
          id: product.id,
          productId: product.id,
          variantId: null,
          name: product.name,
          sku: product.sku || "-",
          category: product.category || "-",
          stock: product.stock,
          minStock: product.minStock,
          price: product.price,
          costPrice: product.costPrice,
        });
      }
    }

    res.json(inventoryItems);
  } catch (error) {
    console.error("Error fetching inventory:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/inventory/history - Get stock movement history
router.get("/history", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    
    const movements = await prisma.stockMovement.findMany({
      where: { businessId },
      include: {
        product: { select: { name: true } },
        variant: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100, // Limit to 100 latest for performance
    });

    res.json(movements);
  } catch (error) {
    console.error("Error fetching inventory history:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/inventory/movement - Manually adjust stock
router.post("/movement", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    const { productId, variantId, type, quantity, reference, notes } = req.body;

    if (!productId || !type || !quantity || quantity <= 0) {
      res.status(400).json({ error: "Missing required fields or invalid quantity" });
      return;
    }

    if (type !== "IN" && type !== "OUT") {
      res.status(400).json({ error: "Invalid movement type" });
      return;
    }

    await prisma.$transaction(async (tx) => {
      // 1. Create stock movement
      await tx.stockMovement.create({
        data: {
          businessId,
          productId,
          variantId: variantId || null,
          type,
          quantity,
          reference: reference || "Restock Manual",
          notes,
        }
      });

      // 2. Update stock
      const stockChange = type === "IN" ? quantity : -quantity;
      
      if (variantId) {
        // Update variant stock
        await tx.productVariant.update({
          where: { id: variantId },
          data: { stock: { increment: stockChange } }
        });
        
        // Also recalculate total product stock
        const allVariants = await tx.productVariant.findMany({ where: { productId } });
        const totalStock = allVariants.reduce((sum, v) => sum + v.stock, 0);
        await tx.product.update({
          where: { id: productId },
          data: { stock: totalStock }
        });
      } else {
        // Update product stock directly
        await tx.product.update({
          where: { id: productId },
          data: { stock: { increment: stockChange } }
        });
      }
    });

    res.json({ message: "Stock updated successfully" });
  } catch (error) {
    console.error("Error updating stock:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
