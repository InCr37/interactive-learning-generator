const readAttachment = require('./readAttachment');

module.exports = class DocxProcessor {
  static process(context, filePath) {
    return readAttachment(context, filePath, 'docx');
  }
};
