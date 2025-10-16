import { error, json } from '@sveltejs/kit';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { mkdir } from 'fs/promises';

export async function POST({ request }) {
    try {
        const formData = await request.formData();
        const files = formData.getAll('files');

        // We're in NodeJS code, powered by SvelteKit 2. Create the folder "storage/uploads" if it doesn't exist
        const uploadDir = 'storage/uploads';
        await mkdir(uploadDir, { recursive: true });
        
        const savedFiles = [];

        for (const file of files) {
            if (!(file instanceof File)) {
                throw error(400, 'Invalid file upload');
            }

            // Validate file type
            const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
            if (!allowedTypes.includes(file.type)) {
                throw error(400, 'Invalid file type');
            }

            // Generate safe filename
            const timestamp = Date.now();
            const safeName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
            const filePath = join(uploadDir, safeName);

            // Convert file to ArrayBuffer and save
            const arrayBuffer = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            await writeFile(filePath, buffer);

            savedFiles.push({
                originalName: file.name,
                savedName: safeName,
                size: file.size,
                type: file.type
            });
        }

        return json({ 
            success: true, 
            files: savedFiles 
        });
    } catch (err) {
        console.error('Upload error:', err);
        throw error(500, 'File upload failed');
    }
}