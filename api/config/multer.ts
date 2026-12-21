import multer from 'multer';

// Multer config
export const upload = multer({
  storage: multer.memoryStorage()
});

export type RequestFile = Express.Multer.File;