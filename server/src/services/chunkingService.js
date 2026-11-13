import crypto from 'crypto';

export const chunkingService = {
  /**
   * Split source code into overlapping semantic line chunks
   *
   * @param {string} filePath - Path of the file in the repository
   * @param {string} content - Raw source code string
   * @param {string} language - Programming language
   * @param {object} options - Chunking options
   * @returns {Array<{ filePath: string, startLine: number, endLine: number, content: string, language: string, chunkHash: string }>}
   */
  chunkCode(filePath, content, language = 'plaintext', options = {}) {
    if (!content || typeof content !== 'string') {
      return [];
    }

    const maxLines = options.maxLines || 45;
    const overlapLines = options.overlapLines || 10;
    const minChunkLength = options.minChunkLength || 20;

    const lines = content.split(/\r?\n/);
    const totalLines = lines.length;

    // Small files under maxLines become a single chunk
    if (totalLines <= maxLines) {
      const trimmed = content.trim();
      if (trimmed.length < minChunkLength) return [];

      const chunkHash = this.createChunkHash(filePath, 1, totalLines, trimmed);
      return [
        {
          filePath,
          startLine: 1,
          endLine: totalLines,
          content: trimmed,
          language,
          chunkHash,
        },
      ];
    }

    const chunks = [];
    let startIdx = 0;

    while (startIdx < totalLines) {
      const endIdx = Math.min(startIdx + maxLines, totalLines);
      const chunkLines = lines.slice(startIdx, endIdx);
      const chunkContent = chunkLines.join('\n').trim();

      const startLineNumber = startIdx + 1;
      const endLineNumber = endIdx;

      if (chunkContent.length >= minChunkLength) {
        const chunkHash = this.createChunkHash(
          filePath,
          startLineNumber,
          endLineNumber,
          chunkContent
        );

        chunks.push({
          filePath,
          startLine: startLineNumber,
          endLine: endLineNumber,
          content: chunkContent,
          language,
          chunkHash,
        });
      }

      // If we reached the end of the file, break
      if (endIdx >= totalLines) {
        break;
      }

      // Step forward by (maxLines - overlapLines)
      startIdx += maxLines - overlapLines;
    }

    return chunks;
  },

  /**
   * Deterministic SHA-256 hash for idempotent chunk deduplication
   */
  createChunkHash(filePath, startLine, endLine, content) {
    return crypto
      .createHash('sha256')
      .update(`${filePath}:${startLine}:${endLine}:${content}`)
      .digest('hex');
  },
};
