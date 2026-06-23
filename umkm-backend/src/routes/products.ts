import { Router, Response, Request } from "express";
import { prisma } from "../prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

const requireBusiness = (req: AuthRequest, res: Response, next: any) => {
  if (!req.user?.businessId) {
    return res.status(403).json({ message: "Business profile required." });
  }
  next();
};

// Create a product
router.post("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description, category, price, costPrice, discountPrice, wholesalePrice, wholesaleMinQty, stock, sold, imageUrl, variants } = req.body;
    
    let pPrice = Number(price) || 0;
    let pStock = Number(stock) || 0;
    let pSold = Number(sold) || 0;
    let calculatedRevenue = pPrice * pSold;

    if (variants && Array.isArray(variants) && variants.length > 0) {
      pStock = variants.reduce((sum: number, v: any) => sum + (Number(v.stock) || 0), 0);
      pSold = variants.reduce((sum: number, v: any) => sum + (Number(v.sold) || 0), 0);
      calculatedRevenue = variants.reduce((sum: number, v: any) => sum + ((Number(v.price) || 0) * (Number(v.sold) || 0)), 0);
      if (pPrice === 0) pPrice = Number(variants[0].price) || 0;
    }

    const productData: any = {
      businessId: req.user!.businessId!,
      name,
      description,
      category,
      price: pPrice,
      costPrice: Number(costPrice) || 0,
      discountPrice: discountPrice ? Number(discountPrice) : null,
      wholesalePrice: wholesalePrice ? Number(wholesalePrice) : null,
      wholesaleMinQty: wholesaleMinQty ? Number(wholesaleMinQty) : null,
      stock: pStock,
      sold: pSold,
      revenue: calculatedRevenue,
      imageUrl,
    };

    if (variants && Array.isArray(variants) && variants.length > 0) {
      productData.variants = {
        create: variants.map((v: any) => ({
          name: v.name,
          price: Number(v.price) || 0,
          costPrice: Number(v.costPrice) || 0,
          stock: Number(v.stock) || 0,
          sold: Number(v.sold) || 0,
        }))
      };
    }

    const product = await prisma.product.create({
      data: productData,
      include: { variants: true }
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update a product
router.put("/:id", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, category, price, costPrice, discountPrice, wholesalePrice, wholesaleMinQty, stock, sold, imageUrl, variants } = req.body;
    
    const existing = await prisma.product.findFirst({
      where: { id, businessId: req.user!.businessId! }
    });

    if (!existing) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    let pPrice = Number(price) || 0;
    let pStock = Number(stock) || 0;
    let pSold = Number(sold) || 0;
    let calculatedRevenue = pPrice * pSold;

    if (variants && Array.isArray(variants) && variants.length > 0) {
      pStock = variants.reduce((sum: number, v: any) => sum + (Number(v.stock) || 0), 0);
      pSold = variants.reduce((sum: number, v: any) => sum + (Number(v.sold) || 0), 0);
      calculatedRevenue = variants.reduce((sum: number, v: any) => sum + ((Number(v.price) || 0) * (Number(v.sold) || 0)), 0);
      if (pPrice === 0) pPrice = Number(variants[0].price) || 0;
    }

    const updateData: any = {
      name,
      description,
      category,
      price: pPrice,
      costPrice: Number(costPrice) || 0,
      discountPrice: discountPrice ? Number(discountPrice) : null,
      wholesalePrice: wholesalePrice ? Number(wholesalePrice) : null,
      wholesaleMinQty: wholesaleMinQty ? Number(wholesaleMinQty) : null,
      stock: pStock,
      sold: pSold,
      revenue: calculatedRevenue,
      imageUrl,
    };

    if (variants && Array.isArray(variants)) {
      await prisma.productVariant.deleteMany({ where: { productId: id } });
      if (variants.length > 0) {
        updateData.variants = {
          create: variants.map((v: any) => ({
            name: v.name,
            price: Number(v.price) || 0,
            costPrice: Number(v.costPrice) || 0,
            stock: Number(v.stock) || 0,
            sold: Number(v.sold) || 0,
          }))
        };
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { variants: true }
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a product
router.delete("/:id", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const existing = await prisma.product.findFirst({
      where: { id, businessId: req.user!.businessId! }
    });

    if (!existing) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    await prisma.product.delete({
      where: { id }
    });

    res.json({ message: "Product deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get product summary (KPIs)
router.get("/summary", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const products = await prisma.product.findMany({
      where: { businessId: req.user!.businessId! },
    });

    const totalProducts = products.length;
    let highPerforming = 0;
    let stagnant = 0;
    let needsReview = 0;

    products.forEach(p => {
      const totalItems = p.stock + p.sold;
      const soldPercent = totalItems > 0 ? (p.sold / totalItems) * 100 : 0;

      if (soldPercent >= 50) {
        highPerforming++;
      } else if (soldPercent >= 20) {
        stagnant++;
      } else {
        needsReview++;
      }
    });

    res.json({
      totalProducts,
      highPerforming,
      stagnant,
      needsReview
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all products
router.get("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const products = await prisma.product.findMany({
      where: { businessId: req.user!.businessId! },
      orderBy: { createdAt: "desc" },
      include: { variants: true }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Public Catalog Endpoint
router.get("/catalog/:businessId", async (req: Request, res: Response): Promise<void> => {
  try {
    const { businessId } = req.params;
    
    const business = await prisma.business.findUnique({
      where: { id: businessId }
    });

    if (!business) {
      res.status(404).json({ message: "Store not found" });
      return;
    }

    const products = await prisma.product.findMany({
      where: { businessId, stock: { gt: 0 } },
      include: { variants: true },
      orderBy: { createdAt: "desc" }
    });

    res.json({
      storeName: business.name,
      products
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
