/**
 * 渐进式互动学习生成器 - 主入口文件
 * 
 * 处理用户输入，协调文档处理、内容分析、互动生成、输出渲染和预览验证的完整工作流。
 * 遵循模块化管道架构：输入文档 → 内容提取 → 概念分析 → 互动设计 → 输出渲染 → 预览验证。
 */

const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { tmpdir } = require('os');

// 导入各模块
const FileProcessor = require('./processors/FileProcessor');
const ContentAnalyzer = require('./analyzers/ContentAnalyzer');
const InteractiveDesigner = require('./generators/InteractiveDesigner');
const OutputRenderer = require('./outputs/OutputRenderer');
const PreviewManager = require('./preview/PreviewManager');
const CheatSheetGenerator = require('./outputs/CheatSheetGenerator');

// 导入优化模块
const LearnerProfileStore = require('./optimization/LearnerProfileStore');
const SessionAnalyticsCollector = require('./optimization/SessionAnalyticsCollector');
const OptimizationEngine = require('./optimization/OptimizationEngine');

// 创建store实例
const profileStore = new LearnerProfileStore();

/**
 * 检测文本的主要语言
 * @param {string} text - 输入文本
 * @returns {string} 语言代码，例如 'en'（英语）、'zh'（中文）
 */
function detectLanguage(text) {
  const sample = text.slice(0, 2000);
  const han = sample.match(/\p{Script=Han}/gu)?.length || 0;
  return han * 2 > (sample.match(/[a-z]/gi)?.length || 0) ? 'zh' : 'en';
}

/**
 * 主技能处理函数
 * @param {Object} context - WorkBuddy技能上下文
 * @param {Object} options - 用户选项
 * @param {string} options.input - 输入文件路径或文本内容
 * @param {string} options.inputType - 输入类型：'file' 或 'text'
 * @param {string} options.outputFormat - 输出格式：'twine', 'html', 'json'（默认：'html'）
 * @param {string} options.targetAudience - 目标受众：'student', 'self-learner', 'professional'（默认：'student'）
 * @param {boolean} options.generateVisuals - 是否生成可视化插图（默认：true）
 * @param {boolean} options.previewInBrowser - 是否在浏览器中预览（默认：true）
 * @returns {Promise<Object>} 处理结果
 */
async function generateInteractiveLearning(context, options = {}) {
  const sessionId = uuidv4();
  const tempDir = path.join(tmpdir(), `interactive-learning-${sessionId}`);
  
  try {
    // 1. 创建临时工作目录
    await fs.ensureDir(tempDir);
    console.log(`[${sessionId}] 临时工作目录：${tempDir}`);
    
    // 2. 处理输入内容
    console.log(`[${sessionId}] 步骤1：处理输入内容`);
    const processedContent = await FileProcessor.processInput(
      context,
      options.input, 
      options.inputType, 
      tempDir
    );
    
    // 3. 检测输入材料的主要语言
    console.log(`[${sessionId}] 步骤2：检测语言`);
    const textToDetect = processedContent.cleanedText || processedContent.extractedText;
    if (!textToDetect?.trim()) throw new Error('No readable source text');
    const detectedLang = options.language?.split('-')[0] || detectLanguage(textToDetect);
    if (!['en', 'zh'].includes(detectedLang)) throw new Error('Use en or zh for language');
    const languageCode = detectedLang === 'zh' ? 'zh-CN' : 'en-US';
    console.log(`[${sessionId}] 检测到语言：${detectedLang}（使用代码：${languageCode}）`);

    // 4. 分析学习内容
    console.log(`[${sessionId}] 步骤3：分析学习内容`);
    const analysisResult = await ContentAnalyzer.analyze(
      processedContent,
      {
        targetAudience: options.targetAudience || 'student',
        language: languageCode
      }
    );
    
    // 5. 设计互动学习体验
    console.log(`[${sessionId}] 步骤5：设计互动学习体验`);

    // 获取学习者配置（用于个性化优化）
    let learnerProfile = null;
    if (options.learnerId) {
      learnerProfile = await profileStore.getProfile(options.learnerId);
      console.log(`[${sessionId}] 已加载学习者配置：${options.learnerId}，历史会话：${learnerProfile.sessionHistory?.length || 0}`);
    }

    const interactiveDesign = await InteractiveDesigner.design(
      analysisResult,
      {
        applyPrinciples: ['progressive-disclosure', 'contextual-narrative', 'constructive-failure', 'problem-solving-opportunities', 'adaptive-adjustment'],
        generateVisuals: options.generateVisuals !== false,
        neutralInterface: true,
        language: languageCode,
        tempDir: tempDir,
        context: context,
        learnerId: options.learnerId,
        learnerProfile: learnerProfile,
        optimizationDirectives: learnerProfile ? OptimizationEngine.generateDirectives(learnerProfile, analysisResult) : null
      }
    );
    
    // 6. 渲染输出
    console.log(`[${sessionId}] 步骤6：渲染输出`);
    interactiveDesign.language = languageCode;
    interactiveDesign.sessionMode = 'teaching';
    const outputFormat = options.outputFormat || 'html';
    const renderResult = await OutputRenderer.render(
      interactiveDesign,
      {
        format: outputFormat,
        language: languageCode, // 传递检测到的语言代码
        outputDir: tempDir
      }
    );
    
    // 7. 预览验证（如果启用）
    if (options.outputPath) {
      const requested = path.resolve(options.outputPath);
      const directory = (await fs.stat(requested).catch(() => null))?.isDirectory()
        || (!path.extname(requested) && !await fs.pathExists(requested));
      const target = directory ? path.join(requested, path.basename(renderResult.outputPath)) : requested;
      await fs.ensureDir(path.dirname(target));
      const root = path.dirname(renderResult.outputPath);
      const files = renderResult.generatedFiles.filter(file => file.type === 'main' || outputFormat === 'html');
      for (const file of files) {
        const dest = file.type === 'main' ? target :
          path.join(path.dirname(target), path.relative(root, file.path));
        if (await fs.pathExists(dest)) throw new Error('Output already exists: ' + dest);
        file.destination = dest;
      }
      for (const file of files) {
        await fs.ensureDir(path.dirname(file.destination));
        await fs.copyFile(file.path, file.destination, fs.constants.COPYFILE_EXCL);
        file.path = file.destination;
        delete file.destination;
      }
      renderResult.outputPath = target;
    }

    let previewUrl = null;
    if (options.previewInBrowser !== false && (outputFormat === 'html' || outputFormat === 'twine')) {
      console.log(`[${sessionId}] 步骤7：预览验证`);
      previewUrl = await PreviewManager.preview(renderResult.outputPath, tempDir, context);
    }

    // 8. 生成并保存速查表/总结
    console.log(`[${sessionId}] 步骤8：生成速查表`);
    let cheatSheetPath = null;
    try {
      const cheatSheetResult = await CheatSheetGenerator.generateAndSave(interactiveDesign, {
        outputDir: tempDir,
        inputPath: options.input
      });
      cheatSheetPath = cheatSheetResult.outputPath;
      console.log(`[${sessionId}] 速查表已生成：${cheatSheetPath}`);
    } catch (cheatSheetError) {
      console.error(`[${sessionId}] 生成速查表失败：`, cheatSheetError.message);
      // 不因失败而中断主流程
    }

    // 9. 收集会话数据并更新学习者配置（用于个性化优化）
    if (options.learnerId) {
      console.log(`[${sessionId}] 步骤9：收集会话数据并更新学习者配置`);
      try {
        const sessionAnalytics = SessionAnalyticsCollector.collect(
          { sessionId, design: interactiveDesign },
          options.learnerResponse || {}
        );
        await profileStore.updateProfile(options.learnerId, sessionAnalytics);
        console.log(`[${sessionId}] 学习者配置已更新：${options.learnerId}`);
      } catch (analyticsError) {
        // 不因 analytics 失败而中断主流程
        console.error(`[${sessionId}] 更新学习者配置失败：`, analyticsError.message);
      }
    }

    // 10. 准备返回结果
    const result = {
      success: true,
      sessionId,
      design: interactiveDesign,
      output: {
        format: outputFormat,
        path: renderResult.outputPath,
        files: renderResult.generatedFiles
      },
      preview: previewUrl,
      tempDir: tempDir,
      learnerId: options.learnerId || null
    };
    
    console.log(`[${sessionId}] 处理完成，输出文件：${renderResult.outputPath}`);
    return result;
    
  } catch (error) {
    console.error(`[${sessionId}] 处理失败：`, error);
    
    // 清理临时目录（可选）
    try {
      await fs.remove(tempDir);
    } catch (cleanupError) {
      console.error(`[${sessionId}] 清理临时目录失败：`, cleanupError);
    }
    
    throw new Error(`互动学习生成失败：${error.message}`);
  }
}

/**
 * 技能主入口 - WorkBuddy技能标准接口
 * @param {Object} context - WorkBuddy技能上下文
 * @param {Object} params - 技能参数
 */
module.exports = async function main(context, params) {
  const { input, inputType = 'text', outputFormat = 'html', targetAudience = 'student', learnerId = null, learnerResponse = null } = params;
  
  if (!input) {
    throw new Error('缺少输入内容。请提供文件路径或文本内容。');
  }
  
  try {
    const result = await generateInteractiveLearning(context, {
      input,
      inputType,
      outputFormat,
      targetAudience,
      language: params.language,
      outputPath: params.outputPath,
      generateVisuals: params.generateVisuals,
      previewInBrowser: params.previewInBrowser,
      learnerId,
      learnerResponse
    });
    
    // 构建用户友好的输出消息
    const outputMessage = buildOutputMessage(result, params);
    
    return {
      success: true,
      message: outputMessage,
      data: result
    };
    
  } catch (error) {
    return {
      success: false,
      message: `生成互动学习内容时出错：${error.message}`,
      error: error.message
    };
  }
};

/**
 * 构建用户友好的输出消息
 */
function buildOutputMessage(result, params) {
  const { outputFormat } = params;
  const { output, preview } = result;
  
  let message = `✅ 互动学习内容生成成功！\n\n`;
  message += `**输出格式**：${outputFormat.toUpperCase()}\n`;
  message += `**输出文件**：${output.path}\n`;
  message += `**生成文件数**：${output.files.length}个\n\n`;
  
  if (preview) {
    message += `**预览地址**：${preview}\n`;
    message += `已自动在浏览器中打开预览。\n\n`;
  }
  
  message += `**设计概览**：\n`;
  message += `- 学习概念：${result.design.concepts.length}个\n`;
  message += `- 互动模块：${result.design.interactiveModules.length}个\n`;
  message += `- 应用原则：${result.design.designPrinciplesApplied.join('、')}\n\n`;
  
  message += `**下一步操作**：\n`;
  if (outputFormat === 'twine') {
    message += `1. 将输出文件导入Twine编辑器进行进一步编辑\n`;
    message += `2. 在Twine中调整分支逻辑和叙事流程\n`;
    message += `3. 导出为HTML或发布到Web\n`;
  } else if (outputFormat === 'html') {
    message += `1. 在浏览器中打开HTML文件进行测试\n`;
    message += `2. 分享给学习者使用\n`;
    message += `3. 如需编辑，可修改生成的HTML文件或重新生成\n`;
  } else if (outputFormat === 'json') {
    message += `1. 使用JSON数据集成到其他学习平台\n`;
    message += `2. 基于数据结构开发自定义前端\n`;
    message += `3. 进行数据分析或个性化推荐\n`;
  }
  
  return message;
}

// 导出函数供测试使用
module.exports.generateInteractiveLearning = generateInteractiveLearning;
module.exports.buildOutputMessage = buildOutputMessage;