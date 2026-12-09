const mongoose = require('mongoose');

const quotationSequenceSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
  },
  seq: {
    type: Number,
    default: 0,
  },
});

quotationSequenceSchema.statics.getNextQuotationId = async function (session = null) {
  const options = { new: true, upsert: true };
  if (session) options.session = session;

  const counter = await this.findByIdAndUpdate(
    'quotationId',
    { $inc: { seq: 1 } },
    options
  );

  const padded = String(counter.seq).padStart(4, '0');
  return `SSFTW${padded}`;
};

quotationSequenceSchema.statics.peekNextQuotationId = async function () {
  const counter = await this.findById('quotationId').lean();
  const nextSeq = (counter?.seq || 0) + 1;
  const padded = String(nextSeq).padStart(4, '0');
  return `SSFTW${padded}`;
};

module.exports = mongoose.model('QuotationSequence', quotationSequenceSchema);
