export interface QualityIssue {
  type: 'dead-code' | 'duplicate' | 'unused-import' | 'long-function' | 'deep-nesting' | 'complex-function';
  file: string;
  line?: number;
  message: string;
  severity: 'low' | 'medium' | 'high';
}

export interface QualityReport {
  issues: QualityIssue[];
  stats: {
    totalFiles: number;
    totalLines: number;
    averageFileSize: number;
    largestFile: { path: string; lines: number };
  };
  timestamp: string;
}

export interface QualityConfig {
  maxFunctionLines: number;
  maxNestingDepth: number;
  maxCyclomaticComplexity: number;
}

const DEFAULT_CONFIG: QualityConfig = {
  maxFunctionLines: 50,
  maxNestingDepth: 5,
  maxCyclomaticComplexity: 10,
};

let config: QualityConfig = { ...DEFAULT_CONFIG };

export function configureQuality(newConfig: Partial<QualityConfig>): void {
  config = { ...config, ...newConfig };
}

function countLines(content: string): number {
  return content.split('\n').length;
}

function calculateCyclomaticComplexity(content: string): number {
  let complexity = 1;
  const patterns = [
    /if\s*\(/g,
    /else\s+if/g,
    /for\s*\(/g,
    /while\s*\(/g,
    /do\s*\{/g,
    /switch\s*\(/g,
    /case\s+/g,
    /\?\s*[^:]+:/g,
    /&&/g,
    /\|\|/g,
    /\?\?/g,
  ];

  for (const pattern of patterns) {
    const matches = content.match(pattern);
    if (matches) {
      complexity += matches.length;
    }
  }

  return complexity;
}

function detectLongFunctions(content: string, filePath: string): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const functionPattern = /(?:function\s+\w+|(?:const|let|var)\s+\w+\s*=\s*(?:async\s+)?(?:function|\([^)]*\)\s*=>)|(?:async\s+)?(?:\([^)]*\)|\w+)\s*=>)/g;
  let match;

  while ((match = functionPattern.exec(content)) !== null) {
    const startLine = content.substring(0, match.index).split('\n').length;
    const braceCount = (content.substring(match.index).match(/\{/g) || []).length;
    const closeBraceCount = (content.substring(match.index).match(/\}/g) || []).length;
    const estimatedLines = Math.abs(braceCount - closeBraceCount) + 10;

    if (estimatedLines > config.maxFunctionLines) {
      issues.push({
        type: 'long-function',
        file: filePath,
        line: startLine,
        message: `Function is ${estimatedLines} lines (max: ${config.maxFunctionLines})`,
        severity: estimatedLines > config.maxFunctionLines * 2 ? 'high' : 'medium',
      });
    }
  }

  return issues;
}

function detectDeepNesting(content: string, filePath: string): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const lines = content.split('\n');
  let currentDepth = 0;

  lines.forEach((line, index) => {
    for (const char of line) {
      if (char === '{') currentDepth++;
      if (char === '}') currentDepth--;
    }

    if (currentDepth > config.maxNestingDepth) {
      issues.push({
        type: 'deep-nesting',
        file: filePath,
        line: index + 1,
        message: `Nesting depth ${currentDepth} exceeds max ${config.maxNestingDepth}`,
        severity: currentDepth > config.maxNestingDepth * 2 ? 'high' : 'medium',
      });
    }
  });

  return issues;
}

function detectComplexFunctions(content: string, filePath: string): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const functionPattern = /(?:function\s+\w+|(?:const|let|var)\s+\w+\s*=\s*(?:async\s+)?(?:function|\([^)]*\)\s*=>)|(?:async\s+)?(?:\([^)]*\)|\w+)\s*=>)/g;
  let match;

  while ((match = functionPattern.exec(content)) !== null) {
    const startLine = content.substring(0, match.index).split('\n').length;
    const complexity = calculateCyclomaticComplexity(content.substring(match.index, match.index + 1000));

    if (complexity > config.maxCyclomaticComplexity) {
      issues.push({
        type: 'complex-function',
        file: filePath,
        line: startLine,
        message: `Cyclomatic complexity ${complexity} exceeds max ${config.maxCyclomaticComplexity}`,
        severity: complexity > config.maxCyclomaticComplexity * 2 ? 'high' : 'medium',
      });
    }
  }

  return issues;
}

export function analyzeCodeQuality(files: { path: string; content: string }[]): QualityReport {
  const issues: QualityIssue[] = [];
  let totalLines = 0;
  let largestFile = { path: '', lines: 0 };

  for (const file of files) {
    const lines = countLines(file.content);
    totalLines += lines;

    if (lines > largestFile.lines) {
      largestFile = { path: file.path, lines };
    }

    issues.push(...detectLongFunctions(file.content, file.path));
    issues.push(...detectDeepNesting(file.content, file.path));
    issues.push(...detectComplexFunctions(file.content, file.path));
  }

  return {
    issues,
    stats: {
      totalFiles: files.length,
      totalLines,
      averageFileSize: Math.round(totalLines / files.length),
      largestFile,
    },
    timestamp: new Date().toISOString(),
  };
}

export function getQualityIssuesByType(issues: QualityIssue[]): Record<string, QualityIssue[]> {
  return issues.reduce((acc, issue) => {
    if (!acc[issue.type]) acc[issue.type] = [];
    acc[issue.type].push(issue);
    return acc;
  }, {} as Record<string, QualityIssue[]>);
}

export function getQualityIssuesBySeverity(issues: QualityIssue[]): Record<string, QualityIssue[]> {
  return issues.reduce((acc, issue) => {
    if (!acc[issue.severity]) acc[issue.severity] = [];
    acc[issue.severity].push(issue);
    return acc;
  }, {} as Record<string, QualityIssue[]>);
}

export function generateQualityScore(issues: QualityIssue[]): number {
  if (issues.length === 0) return 100;

  const highPenalty = issues.filter((i) => i.severity === 'high').length * 10;
  const mediumPenalty = issues.filter((i) => i.severity === 'medium').length * 5;
  const lowPenalty = issues.filter((i) => i.severity === 'low').length * 1;

  const totalPenalty = highPenalty + mediumPenalty + lowPenalty;
  return Math.max(0, 100 - totalPenalty);
}
