import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

function getNextResumeNumber() {
    const files = fs.readdirSync(uploadDir);
    const numbers = files
        .map(f => {
            const match = f.match(/^resume_(\d+)\.pdf$/);
            return match ? parseInt(match[1], 10) : null;
        })
        .filter(n => n !== null);
    return numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const nextNumber = getNextResumeNumber();
        cb(null, `resume_${nextNumber}.pdf`);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed!'), false);
        }
    }
});

export default upload;