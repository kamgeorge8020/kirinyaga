const FABRIC_ERRORS = {
  'FARMER_ALREADY_EXISTS':      { status: 409, message: 'A farmer with this ID or National ID already exists.' },
  'FARMER_NOT_FOUND':           { status: 404, message: 'Farmer not found.' },
  'BATCH_NOT_OPEN':             { status: 400, message: 'Batch is not OPEN. Cannot record delivery.' },
  'BATCH_NOT_CLOSED':           { status: 400, message: 'Batch must be CLOSED before recording transport.' },
  'BATCH_NOT_IN_TRANSIT':       { status: 400, message: 'Batch is not IN_TRANSIT. Cannot confirm arrival.' },
  'BATCH_NOT_AT_MILL':          { status: 400, message: 'Batch is not AT_MILL. Cannot record processing stage.' },
  'BATCH_ALREADY_EXISTS':       { status: 409, message: 'Batch already exists.' },
  'BATCH_HAS_NO_DELIVERIES':    { status: 400, message: 'Cannot close empty batch.' },
  'WRONG_STAGE_SEQUENCE':       { status: 400, message: 'Cannot skip processing stages. Record previous stage first.' },
  'SORTING_TOTALS_MISMATCH':    { status: 400, message: 'AA + AB + C + Waste kg must equal hulling output +-1 kg.' },
  'OFFER_BELOW_FLOOR_PRICE':    { status: 400, message: 'One or more offer prices are below the floor price.' },
  'INSUFFICIENT_INPUT_BALANCE': { status: 400, message: 'Coop input balance insufficient.' },
  'MOISTURE_EXCEEDS_MAX':       { status: 400, message: 'Moisture content exceeds maximum 12.5%.' },
  'DEFECT_EXCEEDS_MAX':         { status: 400, message: 'Defect percentage exceeds maximum 5.0%.' },
  'SETTLEMENT_NOT_APPROVED':    { status: 403, message: 'Settlement has not been approved by all three parties.' },
  'UNLINKED_PAYMENT_ACCOUNTS':  { status: 400, message: 'Some farmers do not have registered payment accounts.' },
  'CONTRACT_NOT_ACTIVE':        { status: 400, message: 'No active season contract.' },
  'CONTRACT_NOT_FOUND':         { status: 404, message: 'Contract not found.' },
  'GRADE_ALREADY_ASSIGNED':     { status: 409, message: 'A grade has already been assigned to this batch.' },
  'BATCH_NOT_READY':            { status: 400, message: 'Batch processing not complete. All 4 stages required.' },
  'USER_NOT_ENROLLED':          { status: 401, message: 'User certificate not found. Please log in again.' },
  'UNKNOWN_USERNAME_PREFIX':    { status: 400, message: 'Username format not recognised.' },
  'NO_FLOOR_PRICE_SET':         { status: 400, message: 'Floor prices have not been set yet.' },
  'OUTTURN_NOT_FOUND':          { status: 404, message: 'Outturn record not found for this batch.' },
  'DISPATCH_NOT_FOUND':         { status: 404, message: 'Dispatch record not found.' },
  'ALREADY_APPROVED':           { status: 409, message: 'Already approved by this organisation.' },
  'ALREADY_SIGNED':             { status: 409, message: 'Already signed by this organisation.' },
};

function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.message);
  console.error('[STACK]', err.stack);
  for (const [code, response] of Object.entries(FABRIC_ERRORS)) {
    if (err.message && err.message.includes(code)) {
      return res.status(response.status).json({ error: code, message: response.message });
    }
  }
  if (err.name === 'JsonWebTokenError') return res.status(401).json({ error: 'INVALID_TOKEN' });
  if (err.name === 'TokenExpiredError') return res.status(401).json({ error: 'TOKEN_EXPIRED' });
  res.status(500).json({ error: 'INTERNAL_SERVER_ERROR', detail: err.message });
}

module.exports = { errorHandler };
