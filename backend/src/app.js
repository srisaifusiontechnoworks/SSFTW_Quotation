const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const customerRoutes = require('./routes/customerRoutes');
const salespersonRoutes = require('./routes/salespersonRoutes');
const preparedByRoutes = require('./routes/preparedByRoutes');
const taxRoutes = require('./routes/taxRoutes');
const companySettingsRoutes = require('./routes/companySettingsRoutes');
const quotationRoutes = require('./routes/quotationRoutes');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SSFTW Quotation API' });
});

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/salespersons', salespersonRoutes);
app.use('/api/prepared-by', preparedByRoutes);
app.use('/api/taxes', taxRoutes);
app.use('/api/company-settings', companySettingsRoutes);
app.use('/api/quotations', quotationRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
