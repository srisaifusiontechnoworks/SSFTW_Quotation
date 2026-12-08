const Product = require('../models/Product');

const getProducts = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { drgNumber: { $regex: search, $options: 'i' } },
        { hsnCode: { $regex: search, $options: 'i' } },
      ];
    }
    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      sellingPrice,
      drgNumber,
      hsnCode,
      breakupComponents,
      allowIncompleteBreakup,
      status,
    } = req.body;

    if (!name || sellingPrice === undefined) {
      return res.status(400).json({ message: 'Product name and selling price are required' });
    }

    const components = Array.isArray(breakupComponents) ? breakupComponents : [];
    if (components.length > 0 && !allowIncompleteBreakup) {
      const sum = components.reduce((acc, c) => acc + Number(c.componentPrice || 0), 0);
      if (Math.abs(sum - Number(sellingPrice)) > 0.01) {
        return res.status(400).json({
          message: `Breakup total (${sum.toFixed(2)}) must equal product selling price (${Number(sellingPrice).toFixed(2)}) unless incomplete breakup is explicitly allowed.`,
        });
      }
    }

    const product = await Product.create({
      name,
      description: description || '',
      sellingPrice: Number(sellingPrice),
      drgNumber: drgNumber || '',
      hsnCode: hsnCode || '',
      breakupComponents: components,
      allowIncompleteBreakup: Boolean(allowIncompleteBreakup),
      status: status || 'active',
    });

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const {
      name,
      description,
      sellingPrice,
      drgNumber,
      hsnCode,
      breakupComponents,
      allowIncompleteBreakup,
      status,
    } = req.body;

    const nextPrice = sellingPrice !== undefined ? Number(sellingPrice) : product.sellingPrice;
    const nextComponents =
      breakupComponents !== undefined ? breakupComponents : product.breakupComponents;
    const nextAllowIncomplete =
      allowIncompleteBreakup !== undefined
        ? Boolean(allowIncompleteBreakup)
        : product.allowIncompleteBreakup;

    if (nextComponents.length > 0 && !nextAllowIncomplete) {
      const sum = nextComponents.reduce((acc, c) => acc + Number(c.componentPrice || 0), 0);
      if (Math.abs(sum - nextPrice) > 0.01) {
        return res.status(400).json({
          message: `Breakup total (${sum.toFixed(2)}) must equal product selling price (${nextPrice.toFixed(2)}) unless incomplete breakup is explicitly allowed.`,
        });
      }
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (sellingPrice !== undefined) product.sellingPrice = nextPrice;
    if (drgNumber !== undefined) product.drgNumber = drgNumber;
    if (hsnCode !== undefined) product.hsnCode = hsnCode;
    if (breakupComponents !== undefined) product.breakupComponents = nextComponents;
    if (allowIncompleteBreakup !== undefined) product.allowIncompleteBreakup = nextAllowIncomplete;
    if (status !== undefined) product.status = status;

    await product.save();
    res.json(product);
  } catch (error) {
    next(error);
  }
};

const deactivateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    product.status = 'inactive';
    await product.save();
    res.json({ message: 'Product deactivated', product });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
};
