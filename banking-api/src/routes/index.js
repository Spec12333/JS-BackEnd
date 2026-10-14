const router = require('express').Router();
const accountRoute = require('./account.routes');
const customerRoute = require('./customer.routes');
const transferRoute = require('./transfer.routes');

router.use('/customers', customerRoute);
router.use('/accounts', accountRoute);
router.use('/transfers', transferRoute);

module.exports = router;