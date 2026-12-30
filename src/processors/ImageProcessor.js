const readAttachment = require('./readAttachment');

module.exports = class ImageProcessor {
  static process(context, filePath) {
    return readAttachment(context, filePath, 'image', '多模态内容生成');
  }
};
