const readAttachment = require('./readAttachment');

module.exports = class PptxProcessor {
  static process(context, filePath) {
    return readAttachment(context, filePath, 'pptx');
  }
};
