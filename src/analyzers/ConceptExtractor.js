/**
 * 关键概念提取器
 *
 * 识别文本中的关键实体和关系。
 * 识别学习材料中的核心概念、术语、定义和它们之间的关系。
 * 支持中英文内容模式匹配。
 */

class ConceptExtractor {
  /**
   * 从处理后的内容中提取关键概念
   * @param {Object} processedContent - 处理后的内容结构
   * @returns {Promise<Array>} 概念数组
   */
  static async extract(processedContent) {
    console.log('提取关键概念');

    const text = processedContent.cleanedText || processedContent.extractedText || '';

    // 简化版概念提取
    const concepts = this.simpleExtractConcepts(text);

    // 确保每个概念都有有效的term（防止undefined）
    concepts.forEach(concept => {
      if (!concept.term || concept.term === 'undefined' || concept.term === 'null') {
        concept.term = concept.definition ? concept.definition.substring(0, 30) : '核心概念';
      }
    });

    return concepts;
  }

  /**
   * 简化版概念提取（支持中英文）
   */
  static simpleExtractConcepts(text) {
    const concepts = [];

    // 检测内容语言（简单判断）
    const hasChinese = /[\u4e00-\u9fff]/.test(text);
    const hasEnglish = /[a-zA-Z]/.test(text);

    const lines = text.split('\n');

    lines.forEach((line, index) => {
      // 中文定义模式
      if (hasChinese) {
        const definitionPatterns = [
          /([^，。；]+?)是([^，。；]+)/g,
          /([^，。；]+)定义为([^，。；]+)/g,
          /([^，。；]+)指([^，。；]+)/g,
          /([^，。；]+)称为([^，。；]+)/g
        ];

        definitionPatterns.forEach(pattern => {
          let match;
          while ((match = pattern.exec(line)) !== null) {
            const concept = match[1].trim();
            const definition = match[2].trim();

            if (concept && definition && concept.length > 0 && definition.length > 1) {
              concepts.push({
                id: `concept_${concepts.length + 1}`,
                term: concept,
                definition: definition,
                type: 'definition',
                sourceLine: index,
                confidence: 0.7
              });
            }
          }
        });
      }

      // 英文定义模式
      if (hasEnglish) {
        const definitionPattern = /(?:^|[.!?]\s+)(?:an?\s+|the\s+)?([a-z][\w -]*?)\s+(?:is defined as|refers to|is|are)\s+([^.!?]+)/gi;
        for (const match of line.matchAll(definitionPattern)) {
          const term = match[1].trim();
          if (/^(it|they|this|that|we)$/i.test(term)) continue;
          concepts.push({
            id: `concept_${concepts.length + 1}`, term, definition: match[2].trim(),
            type: 'definition', sourceLine: index, confidence: 0.7
          });
        }
      }

      // 术语模式：引号、加粗等
      const termPatterns = [
        /"([^"]+)"/g,
        /'([^']+)'/g,
        /【([^】]+)】/g,
        /《([^》]+)》/g
      ];

      termPatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(line)) !== null) {
          const term = match[1].trim();

          if (term && term.length > 1) {
            concepts.push({
              id: `concept_${concepts.length + 1}`,
              term: term,
              type: 'term',
              sourceLine: index,
              confidence: 0.6
            });
          }
        }
      });
    });

    // 去重
    const uniqueConcepts = [];
    const seenTerms = new Set();

    concepts.forEach(concept => {
      const normalizedTerm = concept.term.toLowerCase();
      if (!seenTerms.has(normalizedTerm)) {
        seenTerms.add(normalizedTerm);
        uniqueConcepts.push(concept);
      }
    });

    if (!uniqueConcepts.length && text.trim()) {
      const excerpt = text.trim().split(/[。.!?！？\n]/)[0] || text.trim();
      uniqueConcepts.push({
        id: 'concept_1', term: excerpt.slice(0, 80), definition: excerpt,
        type: 'excerpt', confidence: 0.3
      });
    }

    return uniqueConcepts;
  }
}

module.exports = ConceptExtractor;