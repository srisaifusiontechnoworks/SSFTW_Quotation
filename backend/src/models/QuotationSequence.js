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

  const padded = String(counter.seq).padStart(5, '0');
  return `SSFTW${padded}`;
};

module.exports = mongoose.model('QuotationSequence', quotationSequenceSchema);
