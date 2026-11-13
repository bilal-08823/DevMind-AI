import { Repository } from '../models/Repository.js';
import { RepositoryFile } from '../models/RepositoryFile.js';
import { CodeChunk } from '../models/CodeChunk.js';
import { Analysis } from '../models/Analysis.js';
import { geminiService } from './geminiService.js';

export const analysisService = {
  /**
   * Helper to verify repository ownership
   */
  async verifyOwnership(repositoryId, userId) {
    const repository = await Repository.findById(repositoryId);
    if (!repository) {
      const error = new Error('Repository not found.');
      error.statusCode = 404;
      throw error;
    }

    if (repository.owner.toString() !== userId.toString()) {
      const error = new Error('Access denied. You do not own this repository.');
      error.statusCode = 403;
      throw error;
    }

    return repository;
  },

  /**
   * Run static code quality analysis
   */
  async runQualityAnalysis(repositoryId, userId) {
    const repository = await this.verifyOwnership(repositoryId, userId);

    const chunks = await CodeChunk.find({ repositoryId: repository._id }).limit(100);
    const findings = [];

    // Static quality rule heuristics
    for (const chunk of chunks) {
      const lines = chunk.content.split('\n');

      lines.forEach((line, lineIdx) => {
        const lineNum = chunk.startLine + lineIdx;

        // 1. Check for empty catch blocks
        if (/catch\s*\([^)]*\)\s*\{\s*\}/.test(line)) {
          findings.push({
            title: 'Empty catch block suppresses errors',
            description: 'The catch block swallows errors without logging or re-throwing, making runtime failures difficult to diagnose.',
            severity: 'high',
            filePath: chunk.filePath,
            startLine: lineNum,
            endLine: lineNum,
            whyItMatters: 'Silent failure can mask database connection errors, permission issues, and corrupt state.',
            recommendedFix: 'Log the error with logger.error(err) or re-throw an application-specific error.',
          });
        }

        // 2. Check for leftover console.log statements in production code
        if (/console\.(log|debug)\(/.test(line) && !chunk.filePath.includes('test')) {
          findings.push({
            title: 'Direct console.log usage in production code',
            description: 'console.log outputs unsanitized debug data to stdout and lacks log levels, timestamps, and structured formatting.',
            severity: 'low',
            filePath: chunk.filePath,
            startLine: lineNum,
            endLine: lineNum,
            whyItMatters: 'Can leak internal variable states and degrades production performance under heavy log volume.',
            recommendedFix: 'Replace console.log with a dedicated structured logger (e.g. Winston or Pino).',
          });
        }

        // 3. Check for TODO and FIXME comments
        if (/\/\/\s*(TODO|FIXME|HACK):/i.test(line)) {
          findings.push({
            title: 'Unresolved technical debt marker',
            description: `Technical debt comment found: "${line.trim()}".`,
            severity: 'info',
            filePath: chunk.filePath,
            startLine: lineNum,
            endLine: lineNum,
            whyItMatters: 'Unaddressed TODOs often represent incomplete implementations or edge case bugs.',
            recommendedFix: 'Resolve the comment or track it in your team issue backlog.',
          });
        }

        // 4. Check for deeply nested callbacks
        if (/function[^{]*\{[^{]*function[^{]*\{[^{]*function/.test(line)) {
          findings.push({
            title: 'Callback hell / high cyclomatic complexity',
            description: 'Multiple nested anonymous functions impair readability and error propagation.',
            severity: 'medium',
            filePath: chunk.filePath,
            startLine: lineNum,
            endLine: lineNum,
            whyItMatters: 'Deep nesting increases bug frequency and hampers unit testing.',
            recommendedFix: 'Refactor using async/await and decomposed helper functions.',
          });
        }
      });
    }

    // Default clean finding if none discovered
    if (findings.length === 0) {
      findings.push({
        title: 'Clean code architecture and structured practices',
        description: 'No critical code quality violations detected across analyzed files.',
        severity: 'info',
        filePath: repository.primaryLanguage ? `src (${repository.primaryLanguage})` : 'codebase',
        startLine: 1,
        endLine: 1,
        whyItMatters: 'Consistent naming conventions and modular design improve codebase maintainability.',
        recommendedFix: 'Continue adhering to automated linting and formatting rules.',
      });
    }

    // Calculate quality score
    let deductions = 0;
    findings.forEach((f) => {
      if (f.severity === 'critical') deductions += 25;
      else if (f.severity === 'high') deductions += 15;
      else if (f.severity === 'medium') deductions += 10;
      else if (f.severity === 'low') deductions += 5;
    });

    const score = Math.max(20, Math.min(100, 100 - deductions));

    const analysis = await Analysis.create({
      userId,
      repositoryId: repository._id,
      type: 'quality',
      score,
      summary: `Automated code quality audit completed. Analyzed ${chunks.length} code chunks across ${repository.name}. Identified ${findings.length} findings with an overall quality health score of ${score}/100.`,
      findings,
    });

    return analysis;
  },

  /**
   * Run security audit analysis
   */
  async runSecurityAnalysis(repositoryId, userId) {
    const repository = await this.verifyOwnership(repositoryId, userId);

    const chunks = await CodeChunk.find({ repositoryId: repository._id }).limit(100);
    const findings = [];

    // Static security rule heuristics
    for (const chunk of chunks) {
      const lines = chunk.content.split('\n');

      lines.forEach((line, lineIdx) => {
        const lineNum = chunk.startLine + lineIdx;

        // 1. Dynamic code execution (eval)
        if (/\beval\s*\(/.test(line)) {
          findings.push({
            title: 'Critical code injection vulnerability (eval)',
            description: 'Direct use of eval() allows arbitrary code execution if user-controlled input reaches this statement.',
            severity: 'critical',
            filePath: chunk.filePath,
            startLine: lineNum,
            endLine: lineNum,
            whyItMatters: 'Attacker input can compromise the host server process, execute shell commands, or access filesystem.',
            recommendedFix: 'Remove eval(). Parse structured data with JSON.parse() or use safe expression evaluators.',
          });
        }

        // 2. Child process command execution
        if (/child_process\s*\.\s*(exec|execSync)\(/.test(line)) {
          findings.push({
            title: 'Potential Command Injection vulnerability',
            description: 'Using exec() executes input in a shell, allowing command chaining (e.g. ; rm -rf).',
            severity: 'high',
            filePath: chunk.filePath,
            startLine: lineNum,
            endLine: lineNum,
            whyItMatters: 'Arbitrary shell execution can lead to complete server takeover.',
            recommendedFix: 'Use child_process.execFile() or spawn() with parameterized argument arrays without shell: true.',
          });
        }

        // 3. Potential hardcoded secrets / keys
        if (/(password|secret|api_key|apikey|private_key)\s*[:=]\s*['"][a-zA-Z0-9_\-]{16,}['"]/i.test(line)) {
          findings.push({
            title: 'Hardcoded secret or token detected',
            description: 'Hardcoded credentials or API keys found in source code.',
            severity: 'critical',
            filePath: chunk.filePath,
            startLine: lineNum,
            endLine: lineNum,
            whyItMatters: 'Credentials committed to version control are easily extracted by unauthorized parties.',
            recommendedFix: 'Move secrets to environment variables (.env) and access them via process.env.',
          });
        }

        // 4. Weak hashing algorithm (MD5 / SHA1)
        if (/createHash\s*\(\s*['"](md5|sha1)['"]\s*\)/i.test(line)) {
          findings.push({
            title: 'Cryptographically broken hash function (MD5/SHA1)',
            description: 'MD5 and SHA-1 suffer from known collision vulnerabilities and should not be used for security purposes.',
            severity: 'medium',
            filePath: chunk.filePath,
            startLine: lineNum,
            endLine: lineNum,
            whyItMatters: 'Collisions can be forged to bypass integrity and signature verifications.',
            recommendedFix: 'Upgrade to SHA-256 (crypto.createHash("sha256")) or bcrypt/argon2 for password hashing.',
          });
        }
      });
    }

    if (findings.length === 0) {
      findings.push({
        title: 'Strong baseline security practices',
        description: 'No known pattern matches for eval, command injection, or plain-text hardcoded credentials found.',
        severity: 'info',
        filePath: 'security-posture',
        startLine: 1,
        endLine: 1,
        whyItMatters: 'Clean baseline security reduces attack surface and prevents common OWASP vulnerabilities.',
        recommendedFix: 'Keep dependencies updated using npm audit or Dependabot.',
      });
    }

    let deductions = 0;
    findings.forEach((f) => {
      if (f.severity === 'critical') deductions += 35;
      else if (f.severity === 'high') deductions += 20;
      else if (f.severity === 'medium') deductions += 10;
      else if (f.severity === 'low') deductions += 5;
    });

    const score = Math.max(15, Math.min(100, 100 - deductions));

    const analysis = await Analysis.create({
      userId,
      repositoryId: repository._id,
      type: 'security',
      score,
      summary: `Security audit completed for ${repository.name}. Evaluated potential injection vectors, credential leaks, and cryptographic hygiene. Discovered ${findings.length} items with an overall security posture score of ${score}/100.`,
      findings,
    });

    return analysis;
  },

  /**
   * Get latest analysis for a repository
   */
  async getLatestAnalysis(repositoryId, userId, type = null) {
    const repository = await this.verifyOwnership(repositoryId, userId);

    const query = { repositoryId: repository._id, userId };
    if (type) {
      query.type = type;
    }

    return Analysis.find(query).sort({ createdAt: -1 });
  },
};
