import { axiosClient } from './axiosClient';

export async function uploadImageToStorage(
  file: File,
  folder: 'logos' | 'avatars'
): Promise<string> {
  const { data } = await axiosClient.post('/storage/upload-url', {
    fileType: file.type,
    folder,
  });

  const { uploadUrl, publicUrl } = data;

  await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  });

  return publicUrl;
}