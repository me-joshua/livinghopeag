// Helper function to extract Google Drive file ID from various URL formats
export const extractDriveFileId = (url) => {
  if (!url) return null;
  
  // Direct file ID (25-33 characters, alphanumeric with hyphens and underscores)
  if (/^[\w-]{25,33}$/.test(url)) {
    return url;
  }
  
  // https://drive.google.com/file/d/FILE_ID/view
  const fileMatch = url.match(/\/file\/d\/([\w-]{25,33})/);
  if (fileMatch) return fileMatch[1];

  // https://lh3.googleusercontent.com/d/FILE_ID=...
  const dMatch = url.match(/\/d\/([\w-]{25,33})/);
  if (dMatch) return dMatch[1];
  
  // https://drive.google.com/open?id=FILE_ID
  const openMatch = url.match(/[?&]id=([\w-]{25,33})/);
  if (openMatch) return openMatch[1];
  
  // https://drive.google.com/uc?id=FILE_ID
  const ucMatch = url.match(/\/uc\?.*id=([\w-]{25,33})/);
  if (ucMatch) return ucMatch[1];
  
  return null;
};

// Helper function to extract Google Drive folder ID from various URL formats
export const extractDriveFolderId = (url) => {
  if (!url) return null;
  
  // Direct folder ID (25-33 characters)
  if (/^[\w-]{25,33}$/.test(url)) {
    return url;
  }
  
  // https://drive.google.com/drive/folders/FOLDER_ID
  const folderMatch = url.match(/\/folders\/([\w-]{25,33})/);
  if (folderMatch) return folderMatch[1];
  
  // https://drive.google.com/drive/u/0/folders/FOLDER_ID
  const uFolderMatch = url.match(/\/u\/\d+\/folders\/([\w-]{25,33})/);
  if (uFolderMatch) return uFolderMatch[1];
  
  return null;
};

// Helper function to convert Google Drive URL to direct embed/view URL
export const convertDriveToEmbedUrl = (url, type = 'image') => {
  const fileId = extractDriveFileId(url);
  if (!fileId) return null;
  
  if (type === 'video') {
    // For videos, use the preview URL
    return `https://drive.google.com/file/d/${fileId}/preview`;
  } else {
    // For images, use the direct view URL (uc format for better compatibility)
    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }
};

// Helper function to get thumbnail URL for Google Drive file
export const getDriveThumbnail = (url) => {
  const fileId = extractDriveFileId(url);
  if (!fileId) return null;
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w400`;
};

// Helper function to get embeddable Google Drive folder URL
export const getDriveFolderEmbedUrl = (folderUrl) => {
  const folderId = extractDriveFolderId(folderUrl);
  if (!folderId) return null;
  
  // Return the grid view embed URL for the folder
  return `https://drive.google.com/embeddedfolderview?id=${folderId}#grid`;
};

