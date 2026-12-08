const fs = require('fs');
const path = require('path');
const { BlobServiceClient } = require('@azure/storage-blob');

const GENERATED_DIR = path.join(__dirname, '..', 'generated');

function isAzureStorageConfigured() {
  return Boolean(
    process.env.AZURE_STORAGE_CONNECTION_STRING &&
      process.env.AZURE_STORAGE_CONNECTION_STRING.trim() &&
      process.env.AZURE_STORAGE_CONTAINER &&
      process.env.AZURE_STORAGE_CONTAINER.trim()
  );
}

function ensureLocalDir(subdir) {
  const target = path.join(GENERATED_DIR, subdir);
  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
  }
  return target;
}

/**
 * Save a buffer to Azure Blob Storage when configured, or to local server/generated/<subdir>/<filename>.
 * Returns { url, storage: 'azure-blob' | 'local-file' }.
 */
async function saveBuffer({ buffer, filename, subdir = 'misc', contentType = 'application/octet-stream' }) {
  if (isAzureStorageConfigured()) {
    try {
      const connStr = process.env.AZURE_STORAGE_CONNECTION_STRING.trim();
      const containerName = process.env.AZURE_STORAGE_CONTAINER.trim();
      const blobServiceClient = BlobServiceClient.fromConnectionString(connStr);
      const containerClient = blobServiceClient.getContainerClient(containerName);
      await containerClient.createIfNotExists({ access: 'blob' });

      const blobName = `${subdir}/${filename}`;
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.uploadData(buffer, {
        blobHTTPHeaders: { blobContentType: contentType },
      });

      return {
        url: blockBlobClient.url,
        storage: 'azure-blob',
      };
    } catch (err) {
      console.warn(`[AzureStorage] Upload failed (${err.message}). Falling back to local file storage.`);
    }
  }

  const dir = ensureLocalDir(subdir);
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, buffer);
  return {
    url: `/generated/${subdir}/${filename}`,
    storage: 'local-file',
  };
}

module.exports = {
  isAzureStorageConfigured,
  saveBuffer,
  GENERATED_DIR,
};
