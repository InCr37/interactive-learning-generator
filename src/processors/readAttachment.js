// Hosts supply their own document reader or vision integration.
module.exports = async function readAttachment(context, filePath, format, tool = format) {
  const recovery = 'Provide a reader or paste the source text.';
  if (typeof context?.useSkill !== 'function') {
    throw new Error(`No ${format} reader available. ${recovery}`);
  }
  let result;
  try {
    result = await context.useSkill(tool, { filePath });
  } catch (cause) {
    throw new Error(`Cannot read ${format}: ${cause.message}. ${recovery}`, { cause });
  }
  const parts = result?.slides ?? result?.sections ?? result?.pages;
  const joined = Array.isArray(parts) && parts.map(part =>
    typeof part === 'string' ? part : [part?.title, part?.text, part?.content, part?.notes]
      .filter(value => typeof value === 'string').join('\n')
  ).join('\n');
  const extractedText = [result, result?.text, result?.content, result?.extractedText,
    format === 'image' && result?.description, joined]
    .find(value => typeof value === 'string' && value.trim());
  if (!extractedText) throw new Error(`Empty ${format} extraction. ${recovery}`);
  return { ...(typeof result === 'object' ? result : {}), format, filePath,
    extractedText, metadata: result?.metadata || {} };
};
