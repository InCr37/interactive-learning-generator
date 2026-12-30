const readAttachment = require('./readAttachment');

module.exports = class PdfProcessor {
  static process(context, filePath) {
    return readAttachment(context, filePath, 'pdf');
  }
};
