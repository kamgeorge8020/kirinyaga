require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/auth.routes');
const farmerRoutes = require('./routes/farmers.routes');
const batchRoutes = require('./routes/batches.routes');
const deliveryRoutes = require('./routes/deliveries.routes');
const processingRoutes = require('./routes/processing.routes');
const gradingRoutes = require('./routes/grading.routes');
const purchaseRoutes = require('./routes/purchases.routes');
const inputRoutes = require('./routes/inputs.routes');
const contractRoutes = require('./routes/contracts.routes');
const loanRoutes = require('./routes/loans.routes');
const paymentRoutes = require('./routes/payments.routes');
const pricingRoutes = require('./routes/pricing.routes');
const settlementRoutes = require('./routes/settlement.routes');
const accountRoutes = require('./routes/accounts.routes');
const auditRoutes = require('./routes/audit.routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/processing', processingRoutes);
app.use('/api/grading', gradingRoutes);
app.use('/api/endorsements', gradingRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/inputs', inputRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/settlement', settlementRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/outurn', gradingRoutes);
app.use('/api/audit', auditRoutes);

app.use(errorHandler);

module.exports = app;
