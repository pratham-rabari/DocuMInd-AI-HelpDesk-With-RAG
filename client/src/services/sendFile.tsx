const API_URL = 'http://localhost:5000/api'

export async function sendFile(file: File, fileName: string): Promise<Response> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('fileName', fileName.trim())

  const response = await fetch(`${API_URL}/add-file`, {
    method: 'POST',
    body: formData,
  })

  console.log(response,"res");

  return response
}

export async function getDocuments(): Promise<Response> {
  const result = await fetch(`${API_URL}/documents`, { method: 'GET' });
  return result;
}
